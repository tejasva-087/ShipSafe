"""Score one pre-dispatch order with the saved DispatchGate pipeline."""

from pathlib import Path
import argparse
import json
import math

import joblib
import pandas as pd
try:  # supports both `python src/predict.py` and `import src.predict`
    from src.pincode_features import model_median_pincode_rate, normalize_pincode
except ImportError:
    from pincode_features import model_median_pincode_rate, normalize_pincode

ROOT = Path(__file__).resolve().parents[1]
SAMPLE_ORDER = {
    "payment_method": "COD", "order_amount_inr": 1499.0,
    "pincode": "560001", "customer_past_orders": 1,
    "customer_past_rto": 0, "address_length": 72,
    "has_house_or_flat_num": 1, "is_vague_landmark": 0,
    "city_pincode_mismatch": 0, "order_hour": 14,
}


def validate_order(order, config):
    features = config["features"]
    missing, extra = sorted(set(features) - set(order)), sorted(set(order) - set(features))
    if missing or extra:
        raise ValueError("Feature mismatch; missing={}, unexpected={}".format(missing, extra))
    if order["payment_method"] not in ("COD", "PREPAID"):
        raise ValueError("payment_method must be COD or PREPAID.")
    numeric = [feature for feature in features if feature != "payment_method"]
    for feature in numeric:
        try:
            value = float(order[feature])
        except (TypeError, ValueError):
            raise ValueError("{} must be numeric.".format(feature))
        if not math.isfinite(value):
            raise ValueError("{} must be finite.".format(feature))
    if float(order["order_amount_inr"]) <= 0:
        raise ValueError("order_amount_inr must be greater than 0.")
    if not 0 <= float(order["pincode_rto_rate"]) <= 1:
        raise ValueError("pincode_rto_rate must be between 0 and 1.")
    if not 0 <= float(order["order_hour"]) <= 23:
        raise ValueError("order_hour must be between 0 and 23.")
    for feature in ["customer_past_orders", "customer_past_rto", "address_length", "order_hour"]:
        if float(order[feature]) != int(float(order[feature])):
            raise ValueError("{} must be an integer.".format(feature))
    for feature in ["has_house_or_flat_num", "is_vague_landmark", "city_pincode_mismatch"]:
        if order[feature] not in (0, 1, False, True):
            raise ValueError("{} must be 0 or 1.".format(feature))
    if float(order["customer_past_orders"]) < 0 or float(order["customer_past_rto"]) < 0:
        raise ValueError("Customer history counts cannot be negative.")
    if float(order["customer_past_rto"]) > float(order["customer_past_orders"]):
        raise ValueError("customer_past_rto cannot exceed customer_past_orders.")
    if float(order["address_length"]) < 0:
        raise ValueError("address_length cannot be negative.")


def predict_order(order):
    """Return an estimated RTO score and its threshold-based routing decision."""
    config = json.loads((ROOT / "models" / "decision_config.json").read_text())
    api_features = ["pincode" if feature == "pincode_rto_rate" else feature
                    for feature in config["features"]]
    missing, extra = sorted(set(api_features) - set(order)), sorted(set(order) - set(api_features))
    if missing or extra:
        raise ValueError("Feature mismatch; missing={}, unexpected={}".format(missing, extra))
    normalize_pincode(order["pincode"])
    model = joblib.load(ROOT / "models" / (config["model_name"] + ".joblib"))
    rate = model_median_pincode_rate(model, config["numerical_features"])
    model_order = dict(order)
    model_order.pop("pincode")
    model_order["pincode_rto_rate"] = rate
    validate_order(model_order, config)
    row = pd.DataFrame([{feature: model_order[feature] for feature in config["features"]}],
                       columns=config["features"])
    probability = float(model.predict_proba(row)[0, 1])
    threshold = float(config["threshold"])
    return {
        "rto_probability": probability,
        "score_label": "estimated model score; synthetic V1 training data",
        "pincode_rto_rate_used": rate,
        "pincode_rate_source": "synthetic_model_median_fallback",
        "threshold": threshold,
        "decision": "MANUAL_REVIEW" if probability >= threshold else "APPROVE",
        "model_name": config["model_name"], "model_version": config["model_version"],
    }


def main():
    parser = argparse.ArgumentParser(description="Predict pre-dispatch RTO risk.")
    parser.add_argument("--input", help="JSON object or path to a JSON file containing one order.")
    parser.add_argument("--example", action="store_true", help="Score a built-in example order.")
    args = parser.parse_args()
    if args.example:
        order = SAMPLE_ORDER
    elif args.input:
        candidate = Path(args.input)
        raw = candidate.read_text() if candidate.is_file() else args.input
        order = json.loads(raw)
    else:
        parser.error("provide --input or use --example")
    if not isinstance(order, dict):
        raise ValueError("Input must be a JSON object with one order's feature values.")
    print(json.dumps(predict_order(order), indent=2))


if __name__ == "__main__":
    main()
