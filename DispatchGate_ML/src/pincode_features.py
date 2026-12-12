"""Past-only PIN-code RTO feature construction and inference lookup."""

import re

import numpy as np
import pandas as pd

PINCODE_PATTERN = re.compile(r"^[1-9][0-9]{5}$")
DEFAULT_SMOOTHING_ORDERS = 20


def normalize_pincode(value):
    if isinstance(value, bool) or value is None:
        raise ValueError("pincode must be a six-digit Indian PIN code string.")
    pin = str(value).strip()
    if not PINCODE_PATTERN.fullmatch(pin):
        raise ValueError("pincode must be six digits and cannot start with 0.")
    return pin


def derive_past_only_rates(frame, smoothing_orders=DEFAULT_SMOOTHING_ORDERS):
    """Compute PIN rates using only labels resolved before each order is placed.

    For a PIN with prior orders, shrink its observed rate toward the overall rate
    from prior rows. Rows with no prior global history are NaN and are imputed by
    the model pipeline using training-only statistics.
    """
    timestamps = pd.to_datetime(frame["order_timestamp"], errors="coerce", utc=True)
    available = pd.to_datetime(frame["rto_resolved_at"], errors="coerce", utc=True)
    if timestamps.isna().any() or available.isna().any():
        raise ValueError("order_timestamp and rto_resolved_at must be valid timestamps.")
    if (available < timestamps).any():
        raise ValueError("rto_resolved_at cannot be earlier than order_timestamp.")
    pins = frame["pincode"].map(normalize_pincode)
    target = frame["is_rto"].astype(int)
    per_pin = {}
    total_orders = 0
    total_rtos = 0
    rates = pd.Series(np.nan, index=frame.index, dtype=float)

    events = pd.DataFrame({"available": available}, index=frame.index).sort_values(
        "available", kind="stable")
    event_indices = events.index.tolist()
    event_times = events["available"].tolist()
    event_position = 0
    ordered = pd.DataFrame({"timestamp": timestamps}, index=frame.index).sort_values(
        "timestamp", kind="stable")
    for order_time, batch in ordered.groupby("timestamp", sort=True):
        while event_position < len(event_indices) and event_times[event_position] < order_time:
            event_index = event_indices[event_position]
            pin = pins.loc[event_index]
            pin_orders, pin_rtos = per_pin.get(pin, (0, 0))
            label = int(target.loc[event_index])
            per_pin[pin] = (pin_orders + 1, pin_rtos + label)
            total_orders += 1
            total_rtos += label
            event_position += 1
        indices = batch.index
        # Orders sharing a timestamp must not use each other's outcomes.
        for index in indices:
            global_rate = total_rtos / float(total_orders) if total_orders else np.nan
            pin = pins.loc[index]
            pin_orders, pin_rtos = per_pin.get(pin, (0, 0))
            if pin_orders and np.isfinite(global_rate):
                rate = (pin_rtos + smoothing_orders * global_rate) / (pin_orders + smoothing_orders)
            else:
                rate = global_rate
            rates.loc[index] = rate

    # All CSV labels are finalized when the model is being trained. Persist that
    # matured history for future API predictions, separately from row features.
    per_pin = {}
    total_orders = 0
    total_rtos = 0
    for index in frame.index:
        pin = pins.loc[index]
        pin_orders, pin_rtos = per_pin.get(pin, (0, 0))
        label = int(target.loc[index])
        per_pin[pin] = (pin_orders + 1, pin_rtos + label)
        total_orders += 1
        total_rtos += label

    history = {
        "smoothing_orders": int(smoothing_orders),
        "total_orders": int(total_orders),
        "total_rtos": int(total_rtos),
        "by_pincode": {pin: {"orders": int(counts[0]), "rtos": int(counts[1])}
                       for pin, counts in per_pin.items()},
    }
    return rates, history


def lookup_pincode_rate(pincode, history):
    """Return the smoothed rate and source from a saved business history."""
    pin = normalize_pincode(pincode)
    total_orders = int(history.get("total_orders", 0))
    total_rtos = int(history.get("total_rtos", 0))
    if total_orders == 0:
        return None, "no_business_pin_history"
    global_rate = total_rtos / float(total_orders)
    counts = history.get("by_pincode", {}).get(pin)
    if not counts or int(counts.get("orders", 0)) == 0:
        return float(global_rate), "business_global_fallback"
    smoothing = float(history.get("smoothing_orders", DEFAULT_SMOOTHING_ORDERS))
    pin_orders = int(counts["orders"])
    pin_rtos = int(counts["rtos"])
    rate = (pin_rtos + smoothing * global_rate) / (pin_orders + smoothing)
    return float(rate), "business_pincode_history"


def model_median_pincode_rate(model, numerical_features):
    """Get the training-fitted median used for PINs without history."""
    if "pincode_rto_rate" not in numerical_features:
        raise ValueError("Saved model metadata does not define the PIN-rate feature.")
    preprocessor = model.named_steps["preprocessor"]
    numeric_pipeline = preprocessor.named_transformers_["numeric"]
    index = numerical_features.index("pincode_rto_rate")
    return float(numeric_pipeline.named_steps["imputer"].statistics_[index])
