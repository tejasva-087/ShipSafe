"""Create descriptive plots and summaries for the synthetic V1 dataset."""

from pathlib import Path
import json
import os
import tempfile

ROOT = Path(__file__).resolve().parents[1]
MPL_CACHE = Path(tempfile.gettempdir()) / "dispatchgate_matplotlib_cache"
FONT_CACHE = Path(tempfile.gettempdir()) / "dispatchgate_font_cache"
MPL_CACHE.mkdir(parents=True, exist_ok=True)
FONT_CACHE.mkdir(parents=True, exist_ok=True)
os.environ.setdefault("MPLCONFIGDIR", str(MPL_CACHE))
os.environ.setdefault("XDG_CACHE_HOME", str(FONT_CACHE))
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

DATA_PATH = ROOT / "data" / "raw" / "cod_rto_dataset.csv"
OUTPUT = ROOT / "reports" / "figures"


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(DATA_PATH)
    sns.set_theme(style="whitegrid")

    fig, axes = plt.subplots(1, 2, figsize=(11, 4))
    counts = df["is_rto"].value_counts().reindex([0, 1])
    sns.barplot(x=["Non-RTO", "RTO"], y=counts.values, ax=axes[0], color="#3b82f6")
    axes[0].set(title="Synthetic target counts", xlabel="Outcome", ylabel="Orders")
    payment_rates = df.groupby("payment_method")["is_rto"].mean().sort_values(ascending=False)
    sns.barplot(x=payment_rates.index, y=payment_rates.values, ax=axes[1], color="#f59e0b")
    axes[1].set(title="RTO rate by payment method", xlabel="Payment method", ylabel="RTO rate",
                ylim=(0, 1))
    fig.suptitle("DispatchGate V1 synthetic data — descriptive only")
    fig.tight_layout()
    fig.savefig(OUTPUT / "target_and_payment.png", dpi=160, bbox_inches="tight")
    plt.close(fig)

    df["order_amount_quartile"] = pd.qcut(df["order_amount_inr"], 4, duplicates="drop")
    grouped = df.groupby("order_amount_quartile", observed=True)["is_rto"].agg(["mean", "count"])
    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    sns.boxplot(data=df, x="is_rto", y="order_amount_inr", ax=axes[0], color="#60a5fa")
    axes[0].set(title="Order amount by outcome", xlabel="is_rto", ylabel="INR")
    sns.barplot(x=grouped.index.astype(str), y=grouped["mean"].values, ax=axes[1], color="#a78bfa")
    axes[1].tick_params(axis="x", rotation=25)
    axes[1].set(title="RTO rate by order amount quartile", xlabel="Amount quartile",
                ylabel="RTO rate", ylim=(0, 1))
    fig.suptitle("DispatchGate V1 synthetic data — descriptive only")
    fig.tight_layout()
    fig.savefig(OUTPUT / "order_amount_patterns.png", dpi=160, bbox_inches="tight")
    plt.close(fig)

    selected = ["pincode_rto_rate", "customer_past_orders", "customer_past_rto",
                "address_length", "has_house_or_flat_num", "is_vague_landmark",
                "city_pincode_mismatch", "order_hour", "is_rto"]
    correlations = df[selected].corr(numeric_only=True)["is_rto"].drop("is_rto").sort_values()
    fig, ax = plt.subplots(figsize=(8, 5))
    colors = ["#ef4444" if value < 0 else "#10b981" for value in correlations.values]
    ax.barh(correlations.index, correlations.values, color=colors)
    ax.axvline(0, color="black", linewidth=0.8)
    ax.set(title="Feature correlations with synthetic target", xlabel="Pearson correlation")
    fig.suptitle("DispatchGate V1 synthetic data — association, not causation")
    fig.tight_layout()
    fig.savefig(OUTPUT / "feature_target_correlations.png", dpi=160, bbox_inches="tight")
    plt.close(fig)

    feature_rates = {}
    for feature in ["payment_method", "has_house_or_flat_num", "is_vague_landmark",
                    "city_pincode_mismatch"]:
        stats = df.groupby(feature)["is_rto"].agg(["count", "mean"])
        feature_rates[feature] = [{"value": str(value), "count": int(row["count"]),
                                   "rto_rate": float(row["mean"])}
                                  for value, row in stats.iterrows()]
    findings = {
        "dataset": "V1 synthetic; not a real-world sample",
        "rows": int(len(df)), "overall_rto_rate": float(df["is_rto"].mean()),
        "rto_rate_by_feature": feature_rates,
        "order_amount_quartiles": [{"range": str(index), "count": int(row["count"]),
                                    "rto_rate": float(row["mean"])}
                                   for index, row in grouped.iterrows()],
        "feature_target_correlations": correlations.to_dict(),
        "interpretation": "Descriptive associations only. V1 is synthetic and has no IDs or timestamps to validate history-feature chronology.",
        "plots": ["reports/figures/target_and_payment.png",
                  "reports/figures/order_amount_patterns.png",
                  "reports/figures/feature_target_correlations.png"],
    }
    (ROOT / "reports" / "eda_summary.json").write_text(json.dumps(findings, indent=2, default=str))
    print(json.dumps(findings, indent=2, default=str))


if __name__ == "__main__":
    main()
