"""Train DispatchGate V1 models and select an operating point on validation only."""

from pathlib import Path
import hashlib
import json
import warnings

import joblib
import numpy as np
import pandas as pd
from scipy import sparse
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (accuracy_score, average_precision_score, brier_score_loss,
                             f1_score, log_loss, precision_score, recall_score,
                             roc_auc_score)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

try:  # supports both `python src/train.py` and `import src.train`
    from check_data import DATA_PATH, FEATURES, TARGET, validate_dataset
except ImportError:
    from src.check_data import DATA_PATH, FEATURES, TARGET, validate_dataset

ROOT = Path(__file__).resolve().parents[1]
MODEL_DIR = ROOT / "models"
REPORT_DIR = ROOT / "reports"
RANDOM_STATE = 42
TEST_SIZE = 0.20
VALIDATION_SIZE_OF_DEVELOPMENT = 0.20
MAX_MANUAL_REVIEW_RATE = 0.35
THRESHOLDS = [round(float(v), 2) for v in np.arange(0.05, 0.751, 0.01)]
CATEGORICAL_FEATURES = ["payment_method"]
NUMERICAL_FEATURES = [feature for feature in FEATURES if feature not in CATEGORICAL_FEATURES]


def make_pipeline(classifier):
    numeric = Pipeline([("imputer", SimpleImputer(strategy="median")),
                        ("scaler", StandardScaler())])
    categorical = Pipeline([("imputer", SimpleImputer(strategy="most_frequent")),
                            ("encoder", OneHotEncoder(handle_unknown="ignore"))])
    preprocessor = ColumnTransformer(
        [("numeric", numeric, NUMERICAL_FEATURES),
         ("categorical", categorical, CATEGORICAL_FEATURES)], sparse_threshold=1.0)
    return Pipeline([("preprocessor", preprocessor), ("classifier", classifier)])


def threshold_metrics(y_true, probabilities, threshold):
    predicted = (probabilities >= threshold).astype(int)
    return {
        "threshold": float(threshold),
        "accuracy": float(accuracy_score(y_true, predicted)),
        "precision": float(precision_score(y_true, predicted, zero_division=0)),
        "recall": float(recall_score(y_true, predicted, zero_division=0)),
        "f1_score": float(f1_score(y_true, predicted, zero_division=0)),
        "manual_review_rate": float(predicted.mean()),
        "false_positives": int(((predicted == 1) & (np.asarray(y_true) == 0)).sum()),
        "false_negatives": int(((predicted == 0) & (np.asarray(y_true) == 1)).sum()),
        "true_positives": int(((predicted == 1) & (np.asarray(y_true) == 1)).sum()),
        "true_negatives": int(((predicted == 0) & (np.asarray(y_true) == 0)).sum()),
    }


def calibration_bins(y_true, probabilities, bins=10):
    frame = pd.DataFrame({"actual": np.asarray(y_true), "probability": probabilities})
    frame["bin"] = pd.cut(frame["probability"], bins=np.linspace(0, 1, bins + 1),
                          include_lowest=True, duplicates="drop")
    grouped = frame.groupby("bin", observed=True).agg(
        count=("actual", "size"), mean_predicted_probability=("probability", "mean"),
        observed_rto_rate=("actual", "mean"))
    return [{"bin": str(index), **{key: (int(value) if key == "count" else float(value))
                                  for key, value in row.items()}}
            for index, row in grouped.iterrows()]


def expected_calibration_error(rows):
    total = sum(row["count"] for row in rows)
    return float(sum(row["count"] * abs(row["mean_predicted_probability"] -
                                        row["observed_rto_rate"])
                     for row in rows) / total) if total else 0.0


def split_data(X, y):
    X_development, X_test, y_development, y_test = train_test_split(
        X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=y)
    X_train, X_validation, y_train, y_validation = train_test_split(
        X_development, y_development, test_size=VALIDATION_SIZE_OF_DEVELOPMENT,
        random_state=RANDOM_STATE, stratify=y_development)
    return X_train, X_validation, X_development, X_test, y_train, y_validation, y_development, y_test


def main():
    MODEL_DIR.mkdir(exist_ok=True)
    REPORT_DIR.mkdir(exist_ok=True)
    df = pd.read_csv(DATA_PATH)
    errors = validate_dataset(df)
    if errors:
        raise ValueError("Dataset validation failed: {}".format(errors))
    X, y = df[FEATURES], df[TARGET].astype(int)
    (X_train, X_validation, X_development, X_test, y_train, y_validation,
     y_development, y_test) = split_data(X, y)
    print("Rows: {}; train/validation/development/test: {}/{}/{}/{}".format(
        len(df), len(X_train), len(X_validation), len(X_development), len(X_test)))

    candidates = {
        "logistic_regression": LogisticRegression(
            solver="liblinear", penalty="l2", C=1.0, max_iter=2000,
            random_state=RANDOM_STATE),
        "random_forest": RandomForestClassifier(
            n_estimators=400, min_samples_leaf=3, random_state=RANDOM_STATE,
            n_jobs=-1),
    }
    validation_reports, fitted_models = {}, {}
    for name, classifier in candidates.items():
        print("Training {}...".format(name))
        pipeline = make_pipeline(classifier)
        with warnings.catch_warnings():
            warnings.filterwarnings("error", category=RuntimeWarning,
                                    module=r"sklearn\.linear_model")
            pipeline.fit(X_train, y_train)
        transformed = pipeline.named_steps["preprocessor"].transform(X_train)
        values = transformed.data if sparse.issparse(transformed) else transformed
        if not np.isfinite(values).all():
            raise ValueError("Non-finite transformed values in {} pipeline.".format(name))
        probabilities = pipeline.predict_proba(X_validation)[:, 1]
        rows = [threshold_metrics(y_validation, probabilities, threshold)
                for threshold in THRESHOLDS]
        eligible = [row for row in rows if row["manual_review_rate"] <= MAX_MANUAL_REVIEW_RATE]
        if not eligible:
            raise ValueError("No threshold satisfies the configured review capacity.")
        operating_point = max(eligible, key=lambda row: (row["recall"], row["precision"], -row["threshold"]))
        bins = calibration_bins(y_validation, probabilities)
        validation_reports[name] = {
            "validation_rows": int(len(y_validation)),
            "roc_auc": float(roc_auc_score(y_validation, probabilities)),
            "pr_auc": float(average_precision_score(y_validation, probabilities)),
            "brier_score": float(brier_score_loss(y_validation, probabilities)),
            "log_loss": float(log_loss(y_validation, probabilities, labels=[0, 1])),
            "calibration_bins": bins,
            "expected_calibration_error": expected_calibration_error(bins),
            "thresholds": rows,
            "selected_threshold": operating_point["threshold"],
            "selected_metrics": operating_point,
        }
        fitted_models[name] = pipeline

    # Validation-only selection: maximize recall subject to a 35% review cap.
    selected_name = max(validation_reports, key=lambda name: (
        validation_reports[name]["selected_metrics"]["recall"],
        validation_reports[name]["selected_metrics"]["precision"],
        validation_reports[name]["pr_auc"]))
    selected_threshold = validation_reports[selected_name]["selected_threshold"]
    selected_metrics = validation_reports[selected_name]["selected_metrics"]
    digest = hashlib.sha256(DATA_PATH.read_bytes()).hexdigest()
    config = {
        "model_name": selected_name, "model_version": "v1-2026-12-13",
        "threshold": float(selected_threshold),
        "decision_rule": "MANUAL_REVIEW when predicted RTO probability >= threshold",
        "features": FEATURES, "target": TARGET,
        "categorical_features": CATEGORICAL_FEATURES,
        "numerical_features": NUMERICAL_FEATURES,
        "dataset": {"version": "V1 synthetic", "path": "data/raw/cod_rto_dataset.csv",
                    "sha256": digest, "rows": int(len(df))},
        "training": {"random_state": RANDOM_STATE, "test_size": TEST_SIZE,
                     "validation_size_of_development": VALIDATION_SIZE_OF_DEVELOPMENT,
                     "training_rows": int(len(X_train)), "validation_rows": int(len(X_validation)),
                     "development_rows": int(len(X_development)), "test_rows": int(len(X_test)),
                     "review_capacity_constraint": MAX_MANUAL_REVIEW_RATE,
                     "selection_basis": "Maximize validation recall subject to manual-review rate <= 35%; ties use precision then PR-AUC.",
                     "candidate_models": list(candidates),
                     "classifier_parameters": {name: pipeline.named_steps["classifier"].get_params()
                                                for name, pipeline in fitted_models.items()}},
        "probability_note": "Scores are model estimates; see calibration reports. V1 is synthetic and does not establish real-world probabilities.",
    }
    joblib.dump(fitted_models[selected_name], MODEL_DIR / (selected_name + ".joblib"))
    (MODEL_DIR / "decision_config.json").write_text(json.dumps(config, indent=2, default=str))
    (MODEL_DIR / "feature_schema.json").write_text(json.dumps({
        "features": FEATURES, "target": TARGET, "categorical": CATEGORICAL_FEATURES,
        "numeric": NUMERICAL_FEATURES,
        "domains": {"payment_method": ["COD", "PREPAID"], "pincode_rto_rate": [0, 1],
                    "order_hour": [0, 23], "binary_features": ["has_house_or_flat_num",
                    "is_vague_landmark", "city_pincode_mismatch"]}}, indent=2))
    (MODEL_DIR / "metadata.json").write_text(json.dumps({
        "model_version": config["model_version"], "selected_model": selected_name,
        "threshold": selected_threshold, "dataset_sha256": digest,
        "validation_metrics": selected_metrics, "synthetic_data": True,
    }, indent=2))
    (REPORT_DIR / "validation_thresholds.json").write_text(json.dumps(validation_reports, indent=2))
    (REPORT_DIR / "selected_validation_metrics.json").write_text(json.dumps({
        "model_name": selected_name, "threshold": selected_threshold,
        **validation_reports[selected_name]}, indent=2))
    pd.DataFrame([{"model_name": name, "roc_auc": result["roc_auc"],
                   "pr_auc": result["pr_auc"], "brier_score": result["brier_score"],
                   "log_loss": result["log_loss"],
                   "expected_calibration_error": result["expected_calibration_error"],
                   **result["selected_metrics"]}
                  for name, result in validation_reports.items()]).to_csv(
                      REPORT_DIR / "validation_model_comparison.csv", index=False)
    print("Selected {} at {:.2f}: validation recall {:.3f}, review rate {:.1%}, PR-AUC {:.3f}, Brier {:.3f}.".format(
        selected_name, selected_threshold, selected_metrics["recall"],
        selected_metrics["manual_review_rate"], validation_reports[selected_name]["pr_auc"],
        validation_reports[selected_name]["brier_score"]))
    print("Saved pipeline, schema, metadata, and validation reports. The test set has not been scored.")


if __name__ == "__main__":
    main()
