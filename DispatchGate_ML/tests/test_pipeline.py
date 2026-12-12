import unittest

import pandas as pd

from src.check_data import DATA_PATH, validate_dataset
from src.predict import SAMPLE_ORDER, predict_order

class DataValidationTests(unittest.TestCase):
    def test_v1_passes_domain_validation(self):
        self.assertEqual(validate_dataset(pd.read_csv(DATA_PATH)), [])

    def test_impossible_customer_history_is_rejected(self):
        frame = pd.read_csv(DATA_PATH).iloc[:3].copy()
        frame.loc[frame.index[0], "customer_past_rto"] = 1
        frame.loc[frame.index[0], "customer_past_orders"] = 0
        self.assertIn("customer_history", [issue["check"] for issue in validate_dataset(frame)])


class PredictionTests(unittest.TestCase):
    def test_example_returns_valid_score_and_decision(self):
        result = predict_order(SAMPLE_ORDER)
        self.assertGreaterEqual(result["rto_probability"], 0.0)
        self.assertLessEqual(result["rto_probability"], 1.0)
        self.assertIn(result["decision"], {"APPROVE", "MANUAL_REVIEW"})

    def test_invalid_feature_set_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "Feature mismatch"):
            predict_order({"payment_method": "COD"})

    def test_invalid_customer_history_is_rejected(self):
        order = dict(SAMPLE_ORDER, customer_past_rto=2)
        with self.assertRaisesRegex(ValueError, "cannot exceed"):
            predict_order(order)


if __name__ == "__main__":
    unittest.main()
