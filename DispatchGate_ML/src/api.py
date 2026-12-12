"""Flask HTTP API for the saved DispatchGate prediction pipeline.

Run locally with:
    .venv/bin/python -m src.api
"""

from pathlib import Path
import json
from io import StringIO
import hmac
import os
import threading

import joblib
from flask import Flask, jsonify, request
import pandas as pd

from src.business_training import train_business_model, validate_business_id
from src.pincode_features import (lookup_pincode_rate, model_median_pincode_rate,
                                  normalize_pincode)
from src.predict import SAMPLE_ORDER, validate_order

ROOT = Path(__file__).resolve().parents[1]
API_SAMPLE_ORDER = {"pincode" if key == "pincode_rto_rate" else key: value
                    for key, value in SAMPLE_ORDER.items()}
API_SAMPLE_ORDER["pincode"] = "560001"


def create_app(project_root=ROOT):
    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = 20 * 1024 * 1024
    project_root = Path(project_root)
    shared_models_root = project_root / "models"
    models_root = Path(os.environ.get("DISPATCHGATE_MODELS_DIR", str(shared_models_root)))
    app.config["MODELS_ROOT"] = models_root
    app.config["PROJECT_ROOT"] = project_root

    config = None
    schema = None
    model = None
    load_error = None
    try:
        config = json.loads((shared_models_root / "decision_config.json").read_text())
        schema = json.loads((shared_models_root / "feature_schema.json").read_text())
        model_path = shared_models_root / (config["model_name"] + ".joblib")
        model = joblib.load(model_path)
    except Exception as exc:  # surfaced by health instead of crashing import/WSGI startup
        load_error = str(exc)
    business_cache = {}
    training_lock = threading.Lock()
    api_key = os.environ.get("DISPATCHGATE_API_KEY")
    require_api_key = os.environ.get("DISPATCHGATE_REQUIRE_API_KEY", "false").lower() == "true"

    @app.before_request
    def protect_business_endpoints():
        if request.endpoint not in {"predict", "train", "get_business_model"}:
            return None
        if not api_key:
            if require_api_key:
                return jsonify({"error": "api_key_not_configured",
                                "message": "The API key is not configured on this service."}), 503
            return None  # local development only; configure the key before public deployment
        supplied = request.headers.get("X-API-Key", "")
        if not hmac.compare_digest(supplied, api_key):
            return jsonify({"error": "unauthorized",
                            "message": "A valid X-API-Key header is required."}), 401
        return None

    def resolve_business_model(business_id):
        business_id = validate_business_id(business_id)
        business_dir = models_root / "businesses" / business_id
        active_path = business_dir / "active.json"
        if not active_path.is_file():
            return None, None
        active = json.loads(active_path.read_text())
        version = active["model_version"]
        if business_id in business_cache and business_cache[business_id][0] == version:
            return business_cache[business_id][1], business_cache[business_id][2]
        version_dir = business_dir / "versions" / version
        loaded_model = joblib.load(version_dir / "model.joblib")
        metadata = json.loads((version_dir / "metadata.json").read_text())
        business_cache[business_id] = (version, loaded_model, metadata)
        return loaded_model, metadata

    @app.get("/health")
    def health():
        if model is None:
            return jsonify({"status": "unavailable", "model_loaded": False,
                            "error": load_error}), 503
        return jsonify({"status": "ok", "model_loaded": True,
                        "model_name": config["model_name"],
                        "model_version": config["model_version"]}), 200

    @app.get("/api/v1/schema")
    def get_schema():
        if model is None:
            return jsonify({"error": "model_unavailable",
                            "message": "The prediction model could not be loaded."}), 503
        input_schema = dict(schema)
        input_schema["features"] = [
            "pincode" if feature == "pincode_rto_rate" else feature
            for feature in schema["features"]]
        input_schema["numeric"] = [
            feature for feature in schema["numeric"] if feature != "pincode_rto_rate"]
        input_schema["derived_features"] = {
            "pincode_rto_rate": "Calculated by the API from pincode and historical orders; do not send this field."}
        return jsonify({
            "model_version": config["model_version"],
            "threshold": config["threshold"],
            "decision_rule": config["decision_rule"],
            "input_schema": input_schema,
            "training_target": "is_rto (0 = non-RTO, 1 = RTO)",
            "training_data_note": "For per-PIN training, provide pincode, order_timestamp, and rto_resolved_at instead of pincode_rto_rate; only previously resolved labels contribute to each rate.",
            "request_body": {"order": API_SAMPLE_ORDER},
        }), 200

    @app.post("/api/v1/predict")
    def predict():
        if model is None:
            return jsonify({"error": "model_unavailable",
                            "message": "The prediction model could not be loaded."}), 503
        if not request.is_json:
            return jsonify({"error": "unsupported_media_type",
                            "message": "Send a JSON request with Content-Type: application/json."}), 415
        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            return jsonify({"error": "invalid_request",
                            "message": "Request body must be a JSON object containing an 'order' object."}), 400
        order = payload.get("order")
        if not isinstance(order, dict):
            return jsonify({"error": "invalid_request",
                            "message": "The 'order' field must be a JSON object."}), 400
        business_id = payload.get("business_id")
        if business_id is None:
            selected_model, selected_metadata = model, config
        else:
            try:
                selected_model, selected_metadata = resolve_business_model(business_id)
            except ValueError as exc:
                return jsonify({"error": "invalid_business_id", "message": str(exc)}), 400
            except Exception:
                return jsonify({"error": "business_model_unavailable",
                                "message": "The business model could not be loaded."}), 503
            if selected_model is None:
                return jsonify({"error": "business_model_not_found",
                                "message": "No trained model is registered for this business_id."}), 404
        try:
            model_order, pin_rate, pin_rate_source = build_model_order(
                order, config, selected_model, selected_metadata)
        except ValueError as exc:
            return jsonify({"error": "invalid_order", "message": str(exc)}), 400
        row = pd.DataFrame([order_values(model_order, config)], columns=config["features"])
        probability = float(selected_model.predict_proba(row)[0, 1])
        threshold = float(selected_metadata["threshold"])
        return jsonify({
            "rto_probability": probability,
            "pincode_rto_rate_used": pin_rate,
            "pincode_rate_source": pin_rate_source,
            "score_label": ("business-trained estimate; validate against future orders"
                            if business_id is not None else "estimated model score; synthetic V1 training data"),
            "threshold": threshold,
            "decision": "MANUAL_REVIEW" if probability >= threshold else "APPROVE",
            "model_name": selected_metadata["model_name"],
            "model_version": selected_metadata.get("model_version", config["model_version"]),
            "business_id": business_id,
        }), 200

    @app.post("/api/v1/train")
    def train():
        if request.is_json:
            payload = request.get_json(silent=True)
            if not isinstance(payload, dict):
                return jsonify({"error": "invalid_request",
                                "message": "JSON body must contain business_id and csv fields."}), 400
            business_id = payload.get("business_id")
            csv_text = payload.get("csv")
        elif request.mimetype == "text/csv":
            business_id = request.headers.get("X-Business-ID")
            csv_text = request.get_data(as_text=True)
        else:
            return jsonify({"error": "unsupported_media_type",
                            "message": "Send JSON with business_id and csv, or raw text/csv with X-Business-ID."}), 415
        try:
            business_id = validate_business_id(business_id)
        except ValueError as exc:
            return jsonify({"error": "invalid_business_id", "message": str(exc)}), 400
        if not isinstance(csv_text, str) or not csv_text.strip():
            return jsonify({"error": "invalid_request",
                            "message": "CSV text is required in the request body."}), 400
        try:
            df = pd.read_csv(StringIO(csv_text), dtype={"pincode": "string"})
        except Exception as exc:
            return jsonify({"error": "invalid_csv", "message": "Could not parse CSV: {}".format(exc)}), 400
        csv_bytes = csv_text.encode("utf-8")
        try:
            # Keep training and active-version switching serialized within this process.
            with training_lock:
                metadata, _trained_model = train_business_model(
                    df, business_id, csv_bytes, models_root)
                business_cache[business_id] = (metadata["model_version"], _trained_model, metadata)
        except ValueError as exc:
            return jsonify({"error": "training_data_invalid", "message": str(exc)}), 400
        return jsonify({
            "status": "trained",
            "training_mode": "full_retrain_from_submitted_csv",
            "business_id": business_id,
            "model_name": metadata["model_name"],
            "model_version": metadata["model_version"],
            "threshold": metadata["threshold"],
            "dataset_rows": metadata["dataset_rows"],
            "evaluation_split": metadata["evaluation_split"],
            "pincode_rate_feature": {
                "source": metadata["pincode_rate_feature"]["source"],
                "known_pincode_count": len((metadata["pincode_rate_feature"].get("history") or {}).get("by_pincode", {})),
            },
            "validation_results": metadata["validation_results"],
            "test_metrics": metadata["test_metrics"],
            "warning": metadata["warning"],
        }), 201

    @app.get("/api/v1/models/<business_id>")
    def get_business_model(business_id):
        try:
            _business_model, metadata = resolve_business_model(business_id)
        except ValueError as exc:
            return jsonify({"error": "invalid_business_id", "message": str(exc)}), 400
        except (OSError, KeyError, json.JSONDecodeError):
            return jsonify({"error": "business_model_unavailable",
                            "message": "The business model metadata could not be loaded."}), 503
        if metadata is None:
            return jsonify({"error": "business_model_not_found",
                            "message": "No trained model is registered for this business_id."}), 404
        public_metadata = dict(metadata)
        pin_feature = dict(public_metadata.get("pincode_rate_feature", {}))
        history = pin_feature.pop("history", None)
        pin_feature["known_pincode_count"] = len((history or {}).get("by_pincode", {}))
        public_metadata["pincode_rate_feature"] = pin_feature
        return jsonify(public_metadata), 200

    @app.errorhandler(413)
    def request_too_large(_error):
        return jsonify({"error": "request_too_large",
                        "message": "Request body exceeds the 20 MB limit."}), 413

    return app


def order_values(order, config):
    """Arrange validated request fields in the saved training feature order."""
    return [order[feature] for feature in config["features"]]


def build_model_order(order, config, model, metadata):
    """Accept raw PIN and derive the model's rate feature server-side."""
    public_features = ["pincode" if feature == "pincode_rto_rate" else feature
                       for feature in config["features"]]
    missing = sorted(set(public_features) - set(order))
    extra = sorted(set(order) - set(public_features))
    if missing or extra:
        raise ValueError("Feature mismatch; missing={}, unexpected={}".format(missing, extra))
    pin = normalize_pincode(order["pincode"])
    rate_info = metadata.get("pincode_rate_feature", {})
    history = rate_info.get("history")
    rate, source = lookup_pincode_rate(pin, history) if history else (None, None)
    if rate is None:
        rate = model_median_pincode_rate(model, config.get("numerical_features", []))
        source = ("synthetic_model_median_fallback" if metadata is config
                  else "business_model_median_fallback")
    model_order = dict(order)
    model_order.pop("pincode")
    model_order["pincode_rto_rate"] = rate
    validate_order(model_order, config)
    return model_order, rate, source


app = create_app()


if __name__ == "__main__":
    # Local development only. Use a production WSGI server for deployment.
    app.run(host="127.0.0.1", port=5000, debug=False)
