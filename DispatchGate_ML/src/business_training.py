"""Fit and version a model from one business's labelled CSV orders."""

from datetime import datetime, timezone
from pathlib import Path
import hashlib
import json
import os
import re
import uuid
import warnings

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (accuracy_score, average_precision_score, brier_score_loss,
                             confusion_matrix, f1_score, log_loss, precision_score,
                             recall_score, roc_auc_score)
from sklearn.model_selection import train_test_split

from src.check_data import FEATURES, TARGET, validate_dataset
from src.pincode_features import derive_past_only_rates
from src.train import make_pipeline, threshold_metrics, MAX_MANUAL_REVIEW_RATE, RANDOM_STATE

MIN_ROWS = 300
MAX_ROWS = 50_000
MIN_CLASS_ROWS = 30
OPTIONAL_TIME_COLUMN = "order_timestamp"
LABEL_AVAILABLE_COLUMN = "rto_resolved_at"
THRESHOLDS = [round(float(value), 2) for value in np.arange(0.05, 0.751, 0.01)]
BUSINESS_ID_PATTERN = re.compile(r"^[A-Za-z0-9_-]{1,64}$")


def validate_business_id(business_id):
    if not isinstance(business_id, str) or not BUSINESS_ID_PATTERN.fullmatch(business_id):
        raise ValueError("business_id must be 1–64 letters, numbers, underscores, or hyphens.")
    return business_id


def calibration_bins(y_true, probabilities, bins=10):
    frame = pd.DataFrame({"actual": np.asarray(y_true), "probability": probabilities})
    frame["bin"] = pd.cut(frame["probability"], np.linspace(0, 1, bins + 1),
                          include_lowest=True, duplicates="drop")
    grouped = frame.groupby("bin", observed=True).agg(
        count=("actual", "size"), mean_predicted_probability=("probability", "mean"),
        observed_rto_rate=("actual", "mean"))
    return [{"bin": str(index), "count": int(row["count"]),
             "mean_predicted_probability": float(row["mean_predicted_probability"]),
             "observed_rto_rate": float(row["observed_rto_rate"])}
            for index, row in grouped.iterrows()]


def save_version(model, metadata, business_id, model_root):
    business_dir = model_root / "businesses" / business_id
    version = "{}-{}".format(datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ"),
                             uuid.uuid4().hex[:8])
    version_dir = business_dir / "versions" / version
    version_dir.mkdir(parents=True, exist_ok=False)
    model_path = version_dir / "model.joblib"
    temporary_model = version_dir / "model.joblib.tmp"
    joblib.dump(model, temporary_model)
    os.replace(str(temporary_model), str(model_path))
    metadata["model_version"] = version
    temporary_metadata = version_dir / "metadata.json.tmp"
    temporary_metadata.write_text(json.dumps(metadata, indent=2))
    os.replace(str(temporary_metadata), str(version_dir / "metadata.json"))
    pointer = business_dir / "active.json"
    temporary_pointer = business_dir / "active.json.tmp"
    temporary_pointer.write_text(json.dumps({"model_version": version}, indent=2))
    os.replace(str(temporary_pointer), str(pointer))
    return version


def train_business_model(df, business_id, csv_bytes, model_root):
    """Train on labelled pre-dispatch rows, select on validation, test once, save version."""
    business_id = validate_business_id(business_id)
    if not isinstance(df, pd.DataFrame):
        raise ValueError("CSV must contain a tabular dataset.")
    if not MIN_ROWS <= len(df) <= MAX_ROWS:
        raise ValueError("CSV must contain between {} and {} rows.".format(MIN_ROWS, MAX_ROWS))
    allowed_columns = set(FEATURES + [TARGET])
    raw_pin_mode = "pincode" in df.columns
    if raw_pin_mode:
        expected_raw_columns = (allowed_columns - {"pincode_rto_rate"}) | {
            "pincode", OPTIONAL_TIME_COLUMN, LABEL_AVAILABLE_COLUMN}
        if set(df.columns) != expected_raw_columns:
            raise ValueError("For automatic PIN-rate calculation, CSV must contain all model fields except pincode_rto_rate, plus pincode, order_timestamp, and rto_resolved_at.")
        rates, pincode_history = derive_past_only_rates(df)
        model_frame = df.drop(columns=["pincode", OPTIONAL_TIME_COLUMN,
                                       LABEL_AVAILABLE_COLUMN]).copy()
        model_frame["pincode_rto_rate"] = rates
        has_timestamp = True
        timestamps = pd.to_datetime(df[OPTIONAL_TIME_COLUMN], errors="coerce", utc=True)
    else:
        pincode_history = None
        has_timestamp = OPTIONAL_TIME_COLUMN in df.columns
        allowed_input_columns = allowed_columns | ({OPTIONAL_TIME_COLUMN} if has_timestamp else set())
        if set(df.columns) != allowed_input_columns:
            raise ValueError("CSV columns must match the 10 model features and is_rto; optional order_timestamp is allowed for chronological validation.")
        if has_timestamp:
            timestamps = pd.to_datetime(df[OPTIONAL_TIME_COLUMN], errors="coerce", utc=True)
            if timestamps.isna().any():
                raise ValueError("order_timestamp contains missing or invalid timestamps.")
        else:
            timestamps = None
        model_frame = df[FEATURES + [TARGET]]
    errors = validate_dataset(
        model_frame, allow_missing={"pincode_rto_rate"} if raw_pin_mode else ())
    if errors:
        raise ValueError("CSV failed schema or data validation: {}".format(errors[:5]))
    class_counts = df[TARGET].value_counts()
    if len(class_counts) != 2 or min(class_counts.get(0, 0), class_counts.get(1, 0)) < MIN_CLASS_ROWS:
        raise ValueError("CSV must contain at least {} rows of each is_rto class.".format(MIN_CLASS_ROWS))

    X, y = model_frame[FEATURES], model_frame[TARGET].astype(int)
    if has_timestamp:
        order = timestamps.sort_values(kind="stable").index
        n_test = max(1, int(round(len(order) * 0.20)))
        development_order, test_order = order[:-n_test], order[-n_test:]
        n_validation = max(1, int(round(len(development_order) * 0.20)))
        train_order, validation_order = development_order[:-n_validation], development_order[-n_validation:]
        X_train, X_validation, X_development, X_test = (
            X.loc[train_order], X.loc[validation_order], X.loc[development_order], X.loc[test_order])
        y_train, y_validation, y_development, y_test = (
            y.loc[train_order], y.loc[validation_order], y.loc[development_order], y.loc[test_order])
        split_method = "chronological by order_timestamp: earliest 64% train, next 16% validation, latest 20% test"
    else:
        X_development, X_test, y_development, y_test = train_test_split(
            X, y, test_size=0.20, random_state=RANDOM_STATE, stratify=y)
        X_train, X_validation, y_train, y_validation = train_test_split(
            X_development, y_development, test_size=0.20,
            random_state=RANDOM_STATE, stratify=y_development)
        split_method = "stratified random split; CSV had no order_timestamp"
    for split_name, split_labels in (("training", y_train), ("validation", y_validation), ("test", y_test)):
        if split_labels.nunique() != 2:
            raise ValueError("Both RTO classes must appear in the chronological {} split.".format(split_name))
    candidates = {
        "logistic_regression": LogisticRegression(
            solver="liblinear", penalty="l2", C=1.0, max_iter=2000,
            random_state=RANDOM_STATE),
        "random_forest": RandomForestClassifier(
            n_estimators=250, min_samples_leaf=3,
            random_state=RANDOM_STATE, n_jobs=-1),
    }
    fitted, validation_results = {}, {}
    for name, classifier in candidates.items():
        pipeline = make_pipeline(classifier)
        with warnings.catch_warnings():
            warnings.filterwarnings("error", category=RuntimeWarning,
                                    module=r"sklearn\.linear_model")
            pipeline.fit(X_train, y_train)
        probabilities = pipeline.predict_proba(X_validation)[:, 1]
        thresholds = [threshold_metrics(y_validation, probabilities, t) for t in THRESHOLDS]
        eligible = [row for row in thresholds
                    if row["manual_review_rate"] <= MAX_MANUAL_REVIEW_RATE]
        selected = max(eligible, key=lambda row: (row["recall"], row["precision"],
                                                   -row["threshold"]))
        validation_results[name] = {
            "roc_auc": float(roc_auc_score(y_validation, probabilities)),
            "pr_auc": float(average_precision_score(y_validation, probabilities)),
            "selected_threshold": float(selected["threshold"]),
            "selected_metrics": selected,
        }
        fitted[name] = pipeline

    selected_name = max(validation_results, key=lambda name: (
        validation_results[name]["selected_metrics"]["recall"],
        validation_results[name]["selected_metrics"]["precision"],
        validation_results[name]["pr_auc"]))
    selected_threshold = validation_results[selected_name]["selected_threshold"]
    final_model = fitted[selected_name]
    # Refit on training + validation only; do not touch the held-out test set until now.
    final_model.fit(X_development, y_development)
    test_probabilities = final_model.predict_proba(X_test)[:, 1]
    test_predictions = (test_probabilities >= selected_threshold).astype(int)
    matrix = confusion_matrix(y_test, test_predictions, labels=[0, 1])
    test_metrics = {
        "test_rows": int(len(y_test)),
        "accuracy": float(accuracy_score(y_test, test_predictions)),
        "precision": float(precision_score(y_test, test_predictions, zero_division=0)),
        "recall": float(recall_score(y_test, test_predictions, zero_division=0)),
        "f1_score": float(f1_score(y_test, test_predictions, zero_division=0)),
        "roc_auc": float(roc_auc_score(y_test, test_probabilities)),
        "pr_auc": float(average_precision_score(y_test, test_probabilities)),
        "brier_score": float(brier_score_loss(y_test, test_probabilities)),
        "log_loss": float(log_loss(y_test, test_probabilities, labels=[0, 1])),
        "manual_review_rate": float(test_predictions.mean()),
        "confusion_matrix_labels": ["Non-RTO", "RTO"],
        "confusion_matrix": matrix.tolist(),
        "calibration_bins": calibration_bins(y_test, test_probabilities),
    }
    ece_bins = test_metrics["calibration_bins"]
    test_metrics["expected_calibration_error"] = float(sum(
        row["count"] * abs(row["mean_predicted_probability"] - row["observed_rto_rate"])
        for row in ece_bins) / len(y_test))
    csv_digest = hashlib.sha256(csv_bytes).hexdigest()
    metadata = {
        "business_id": business_id,
        "model_name": selected_name,
        "threshold": float(selected_threshold),
        "features": FEATURES,
        "target": TARGET,
        "dataset_rows": int(len(df)),
        "dataset_sha256": csv_digest,
        "evaluation_split": split_method,
        "pincode_rate_feature": {
            "source": "labels resolved before each order" if pincode_history else "CSV supplied feature; no per-PIN lookup available",
            "history": pincode_history,
        },
        "selection_basis": "Maximize validation recall subject to manual review <= 35%; ties prefer precision then PR-AUC.",
        "validation_results": validation_results,
        "test_metrics": test_metrics,
        "warning": "Metrics are from this business's uploaded sample and do not establish future performance. Re-evaluate on later orders.",
    }
    version = save_version(final_model, metadata, business_id, model_root)
    metadata["model_version"] = version
    return metadata, final_model
