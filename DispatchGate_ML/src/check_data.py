"""Validate the DispatchGate V1 data and write an auditable profile."""

from pathlib import Path
import json

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "data" / "raw" / "cod_rto_dataset.csv"
REPORT_DIR = ROOT / "reports"
TARGET = "is_rto"
FEATURES = [
    "payment_method", "order_amount_inr", "pincode_rto_rate",
    "customer_past_orders", "customer_past_rto", "address_length",
    "has_house_or_flat_num", "is_vague_landmark", "city_pincode_mismatch",
    "order_hour",
]
CATEGORICAL = ["payment_method"]
BINARY = ["has_house_or_flat_num", "is_vague_landmark", "city_pincode_mismatch", TARGET]
INTEGER = ["customer_past_orders", "customer_past_rto", "address_length", "order_hour"]


def validate_dataset(df, allow_missing=()):
    errors = []
    allow_missing = set(allow_missing)
    expected = set(FEATURES + [TARGET])
    if set(df.columns) != expected:
        errors.append({"check": "columns", "message": "Unexpected or missing columns.",
                       "actual": list(df.columns), "expected": FEATURES + [TARGET]})
    if not expected.issubset(df.columns):
        return errors

    missing_counts = df.isna().sum()
    missing_counts = missing_counts[(missing_counts > 0) & ~missing_counts.index.isin(allow_missing)]
    if len(missing_counts):
        errors.append({"check": "missing_values", "message": "Missing values found.",
                       "counts": missing_counts.to_dict()})
    if df.duplicated().any():
        errors.append({"check": "duplicate_rows", "message": "Exact duplicate rows found.",
                       "count": int(df.duplicated().sum())})
    if not df["payment_method"].isin(["COD", "PREPAID"]).all():
        errors.append({"check": "payment_method", "message": "Only COD and PREPAID are supported.",
                       "values": sorted(df["payment_method"].astype(str).unique().tolist())})

    numeric = [c for c in FEATURES if c not in CATEGORICAL] + [TARGET]
    for col in numeric:
        values = pd.to_numeric(df[col], errors="coerce").to_numpy(dtype=float)
        invalid = ~np.isfinite(values)
        if col in allow_missing:
            invalid &= ~np.isnan(values)
        if invalid.any():
            errors.append({"check": "finite_values", "column": col,
                           "message": "Non-numeric or infinite values found.",
                           "count": int(invalid.sum())})

    for col in BINARY:
        if not df[col].isin([0, 1]).all():
            errors.append({"check": "binary_values", "column": col,
                           "message": "Expected only 0 and 1."})
    for col in INTEGER:
        values = pd.to_numeric(df[col], errors="coerce")
        if values.isna().any() or not np.equal(values.dropna(), np.floor(values.dropna())).all():
            errors.append({"check": "integer_values", "column": col,
                           "message": "Expected finite integer values."})

    bounds = {
        "order_amount_inr": (0, None), "pincode_rto_rate": (0, 1),
        "customer_past_orders": (0, None), "customer_past_rto": (0, None),
        "address_length": (0, None), "order_hour": (0, 23), TARGET: (0, 1),
    }
    for col, (low, high) in bounds.items():
        values = pd.to_numeric(df[col], errors="coerce")
        invalid = (values < low) if high is None else ((values < low) | (values > high))
        if col not in allow_missing:
            invalid |= values.isna()
        if invalid.fillna(True).any():
            errors.append({"check": "domain_bounds", "column": col,
                           "message": "Values outside allowed domain.",
                           "count": int(invalid.fillna(True).sum())})
    if (df["customer_past_rto"] > df["customer_past_orders"]).any():
        errors.append({"check": "customer_history", "message": "Past RTO count exceeds past order count."})
    if df[TARGET].nunique(dropna=True) < 2:
        errors.append({"check": "target_classes", "message": "Target must contain both classes."})
    return errors


def build_profile(df):
    numeric = df.select_dtypes(include=[np.number])
    iqr = {}
    for col in numeric.columns:
        if col == TARGET:
            continue
        q1, q3 = numeric[col].quantile([0.25, 0.75])
        spread = q3 - q1
        low, high = q1 - 1.5 * spread, q3 + 1.5 * spread
        iqr[col] = {"lower_fence": float(low), "upper_fence": float(high),
                    "outside_fence_count": int(((numeric[col] < low) | (numeric[col] > high)).sum()),
                    "outside_fence_rate": float(((numeric[col] < low) | (numeric[col] > high)).mean())}
    rates = {}
    for col in ["payment_method", "has_house_or_flat_num", "is_vague_landmark", "city_pincode_mismatch"]:
        rates[col] = df.groupby(col, dropna=False)[TARGET].agg(["count", "mean"]).rename(
            columns={"mean": "rto_rate"}).reset_index().to_dict(orient="records")
    rates["order_amount_quartile"] = pd.qcut(df["order_amount_inr"], 4, duplicates="drop").astype(str)
    amount_groups = df.assign(order_amount_quartile=rates["order_amount_quartile"]).groupby(
        "order_amount_quartile", observed=True)[TARGET].agg(["count", "mean"]).rename(
            columns={"mean": "rto_rate"}).reset_index().to_dict(orient="records")
    return {
        "rows": int(len(df)), "columns": list(df.columns), "dtypes": df.dtypes.astype(str).to_dict(),
        "missing_values": df.isna().sum().to_dict(), "exact_duplicate_rows": int(df.duplicated().sum()),
        "target_counts": {str(k): int(v) for k, v in df[TARGET].value_counts().sort_index().items()},
        "target_rto_rate": float(df[TARGET].mean()),
        "categorical_distributions": {col: {str(k): int(v) for k, v in df[col].value_counts(dropna=False).items()}
                                      for col in CATEGORICAL},
        "numeric_summary": df.describe().to_dict(), "iqr_outlier_screen": iqr,
        "feature_target_correlations": numeric.corr()[TARGET].drop(TARGET).to_dict(),
        "rto_rates_by_feature": {**rates, "order_amount_quartile": amount_groups},
        "leakage_notes": [
            "V1 has no customer IDs, PIN code IDs, or timestamps; its history features cannot be checked for chronological provenance.",
            "All listed columns are intended as pre-dispatch features, but production feature availability still requires source-system verification.",
            "IQR fence counts flag unusual values for review; they do not by themselves indicate invalid records.",
        ],
    }


def main():
    df = pd.read_csv(DATA_PATH)
    errors = validate_dataset(df)
    profile = build_profile(df)
    REPORT_DIR.mkdir(exist_ok=True)
    profile["validation_errors"] = errors
    (REPORT_DIR / "data_profile.json").write_text(json.dumps(profile, indent=2, default=str))
    pd.DataFrame(profile["numeric_summary"]).T.to_csv(REPORT_DIR / "data_numeric_summary.csv")
    print(json.dumps({"rows": profile["rows"], "target_rto_rate": profile["target_rto_rate"],
                      "validation_errors": errors,
                      "profile": str((REPORT_DIR / "data_profile.json").resolve())}, indent=2))
    if errors:
        raise SystemExit("Dataset validation failed; see reports/data_profile.json")


if __name__ == "__main__":
    main()
