"""Evaluate the frozen selected model once on the deterministic untouched test split."""

from pathlib import Path
import json

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import (accuracy_score, average_precision_score, brier_score_loss,
                             classification_report, confusion_matrix, f1_score,
                             log_loss, precision_score, recall_score, roc_auc_score)
from sklearn.model_selection import train_test_split

ROOT = Path(__file__).resolve().parents[1]


def main():
    config = json.loads((ROOT / "models" / "decision_config.json").read_text())
    dataset = pd.read_csv(ROOT / config["dataset"]["path"])
    X, y = dataset[config["features"]], dataset[config["target"]].astype(int)
    _, X_test, _, y_test = train_test_split(
        X, y, test_size=config["training"]["test_size"],
        random_state=config["training"]["random_state"], stratify=y)
    model_path = ROOT / "models" / (config["model_name"] + ".joblib")
    model = joblib.load(model_path)
    probabilities = model.predict_proba(X_test)[:, 1]
    threshold = float(config["threshold"])
    predictions = (probabilities >= threshold).astype(int)
    matrix = confusion_matrix(y_test, predictions, labels=[0, 1])
    report = classification_report(
        y_test, predictions, labels=[0, 1], target_names=["Non-RTO", "RTO"],
        output_dict=True, zero_division=0)
    calibration_frame = pd.DataFrame({"actual": y_test.to_numpy(), "probability": probabilities})
    calibration_frame["bin"] = pd.cut(calibration_frame["probability"],
                                       bins=np.linspace(0, 1, 11), include_lowest=True,
                                       duplicates="drop")
    calibration = calibration_frame.groupby("bin", observed=True).agg(
        count=("actual", "size"), mean_predicted_probability=("probability", "mean"),
        observed_rto_rate=("actual", "mean"))
    calibration_rows = [{"bin": str(index), "count": int(row["count"]),
                         "mean_predicted_probability": float(row["mean_predicted_probability"]),
                         "observed_rto_rate": float(row["observed_rto_rate"])}
                        for index, row in calibration.iterrows()]
    expected_calibration_error = float(sum(
        row["count"] * abs(row["mean_predicted_probability"] - row["observed_rto_rate"])
        for row in calibration_rows) / len(y_test))
    metrics = {
        "model_name": config["model_name"], "model_version": config["model_version"],
        "dataset_version": config["dataset"]["version"], "threshold": threshold,
        "test_rows": int(len(y_test)), "accuracy": float(accuracy_score(y_test, predictions)),
        "precision": float(precision_score(y_test, predictions, zero_division=0)),
        "recall": float(recall_score(y_test, predictions, zero_division=0)),
        "f1_score": float(f1_score(y_test, predictions, zero_division=0)),
        "roc_auc": float(roc_auc_score(y_test, probabilities)),
        "pr_auc": float(average_precision_score(y_test, probabilities)),
        "brier_score": float(brier_score_loss(y_test, probabilities)),
        "log_loss": float(log_loss(y_test, probabilities, labels=[0, 1])),
        "expected_calibration_error": expected_calibration_error,
        "manual_review_rate": float(predictions.mean()),
        "confusion_matrix_labels": ["Non-RTO", "RTO"],
        "confusion_matrix": matrix.tolist(), "classification_report": report,
        "calibration_bins": calibration_rows,
        "interpretation": "Synthetic V1 holdout only; calibration and discrimination do not establish real-world performance.",
    }
    reports = ROOT / "reports"
    reports.mkdir(exist_ok=True)
    (reports / "selected_model_evaluation.json").write_text(json.dumps(metrics, indent=2))
    (reports / "metrics.json").write_text(json.dumps({config["model_name"]: metrics}, indent=2))
    pd.DataFrame(matrix, index=["actual_non_rto", "actual_rto"],
                 columns=["predicted_non_rto", "predicted_rto"]).to_csv(
                     reports / "confusion_matrix.csv")
    pd.DataFrame(calibration_rows).to_csv(reports / "test_calibration.csv", index=False)
    pd.DataFrame([{key: value for key, value in metrics.items()
                   if key not in ("classification_report", "confusion_matrix_labels",
                                  "confusion_matrix", "calibration_bins", "interpretation")}]).to_csv(
                                      reports / "model_comparison.csv", index=False)
    print(json.dumps({key: value for key, value in metrics.items()
                      if key not in ("classification_report", "calibration_bins")}, indent=2))
    print("Saved the final frozen-model evaluation under {}".format(reports))


if __name__ == "__main__":
    main()
