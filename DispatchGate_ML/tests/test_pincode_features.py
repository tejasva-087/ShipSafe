import unittest

import pandas as pd

from src.pincode_features import derive_past_only_rates, lookup_pincode_rate


class PincodeFeatureTests(unittest.TestCase):
    def test_rate_uses_only_labels_resolved_before_order_time(self):
        frame = pd.DataFrame({
            "pincode": ["560001", "560001", "560001"],
            "order_timestamp": ["2026-01-01T00:00Z", "2026-01-01T01:00Z",
                                "2026-01-01T02:01Z"],
            "rto_resolved_at": ["2026-01-01T02:00Z", "2026-01-01T03:00Z",
                                "2026-01-01T04:00Z"],
            "is_rto": [1, 0, 0],
        })
        rates, _history = derive_past_only_rates(frame)
        self.assertTrue(pd.isna(rates.iloc[0]))
        self.assertTrue(pd.isna(rates.iloc[1]))
        self.assertAlmostEqual(rates.iloc[2], 1.0)

    def test_inference_looks_up_pin_and_falls_back_for_new_pin(self):
        frame = pd.DataFrame({
            "pincode": ["560001", "560001", "110001"],
            "order_timestamp": ["2026-01-01T00:00Z", "2026-01-02T00:00Z",
                                "2026-01-03T00:00Z"],
            "rto_resolved_at": ["2026-01-01T01:00Z", "2026-01-02T01:00Z",
                                "2026-01-03T01:00Z"],
            "is_rto": [1, 0, 0],
        })
        _rates, history = derive_past_only_rates(frame)
        known, known_source = lookup_pincode_rate("560001", history)
        unknown, unknown_source = lookup_pincode_rate("400001", history)
        self.assertEqual(known_source, "business_pincode_history")
        self.assertEqual(unknown_source, "business_global_fallback")
        self.assertGreaterEqual(known, 0)
        self.assertLessEqual(known, 1)
        self.assertEqual(unknown, 1.0 / 3.0)

    def test_resolution_before_placement_is_rejected(self):
        frame = pd.DataFrame({
            "pincode": ["560001"], "order_timestamp": ["2026-01-01T02:00Z"],
            "rto_resolved_at": ["2026-01-01T01:00Z"], "is_rto": [1],
        })
        with self.assertRaisesRegex(ValueError, "cannot be earlier"):
            derive_past_only_rates(frame)


if __name__ == "__main__":
    unittest.main()
