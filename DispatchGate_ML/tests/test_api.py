import unittest
from pathlib import Path
import shutil
import tempfile
from unittest.mock import patch

import pandas as pd

from src.api import API_SAMPLE_ORDER, create_app

ROOT = Path(__file__).resolve().parents[1]


class PredictionApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp_project = tempfile.TemporaryDirectory(prefix="dispatchgate_api_test_")
        cls.project_root = Path(cls.temp_project.name)
        models_dir = cls.project_root / "models"
        models_dir.mkdir()
        for name in ("decision_config.json", "feature_schema.json", "logistic_regression.joblib"):
            shutil.copy2(ROOT / "models" / name, models_dir / name)
        cls.client = create_app(project_root=cls.project_root).test_client()

    @classmethod
    def tearDownClass(cls):
        cls.temp_project.cleanup()

    def test_health_reports_loaded_model(self):
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.get_json()["model_loaded"])

    def test_schema_endpoint_returns_expected_features(self):
        response = self.client.get("/api/v1/schema")
        self.assertEqual(response.status_code, 200)
        body = response.get_json()
        self.assertEqual(len(body["input_schema"]["features"]), 10)
        self.assertEqual(body["request_body"]["order"], API_SAMPLE_ORDER)

    def test_predict_returns_score_and_decision(self):
        response = self.client.post("/api/v1/predict", json={"order": API_SAMPLE_ORDER})
        self.assertEqual(response.status_code, 200)
        body = response.get_json()
        self.assertGreaterEqual(body["rto_probability"], 0)
        self.assertLessEqual(body["rto_probability"], 1)
        self.assertIn(body["decision"], {"APPROVE", "MANUAL_REVIEW"})

    def test_invalid_order_returns_clear_client_error(self):
        response = self.client.post("/api/v1/predict", json={"order": {"payment_method": "COD"}})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.get_json()["error"], "invalid_order")

    def test_non_json_request_returns_415(self):
        response = self.client.post("/api/v1/predict", data="not json",
                                    content_type="text/plain")
        self.assertEqual(response.status_code, 415)

    def test_training_csv_creates_business_model_and_prediction_uses_it(self):
        frame = pd.read_csv(ROOT / "data" / "raw" / "cod_rto_dataset.csv")
        sample = frame.sample(n=600, random_state=13)
        csv_text = sample.to_csv(index=False)
        trained = self.client.post("/api/v1/train", json={
            "business_id": "shop_42", "csv": csv_text,
        })
        self.assertEqual(trained.status_code, 201, trained.get_json())
        training_body = trained.get_json()
        self.assertEqual(training_body["dataset_rows"], 600)
        self.assertIn("test_metrics", training_body)

        status = self.client.get("/api/v1/models/shop_42")
        self.assertEqual(status.status_code, 200)
        self.assertEqual(status.get_json()["model_version"], training_body["model_version"])

        prediction = self.client.post("/api/v1/predict", json={
            "business_id": "shop_42", "order": API_SAMPLE_ORDER,
        })
        self.assertEqual(prediction.status_code, 200)
        self.assertEqual(prediction.get_json()["business_id"], "shop_42")
        self.assertEqual(prediction.get_json()["model_version"], training_body["model_version"])

    def test_raw_csv_body_training_is_supported(self):
        frame = pd.read_csv(ROOT / "data" / "raw" / "cod_rto_dataset.csv")
        frame = frame.sample(n=600, random_state=17)
        frame = frame.drop(columns=["pincode_rto_rate"])
        frame["pincode"] = ["560001", "110001", "400001"] * 200
        frame["order_timestamp"] = pd.date_range("2026-01-01", periods=len(frame),
                                                 freq="h").astype(str)
        frame["rto_resolved_at"] = (pd.to_datetime(frame["order_timestamp"]) +
                                    pd.Timedelta(days=5)).astype(str)
        csv_text = frame.to_csv(index=False)
        response = self.client.post("/api/v1/train", data=csv_text,
                                   content_type="text/csv",
                                   headers={"X-Business-ID": "shop_raw"})
        self.assertEqual(response.status_code, 201, response.get_json())
        self.assertIn("chronological", response.get_json()["evaluation_split"])
        self.assertEqual(response.get_json()["pincode_rate_feature"]["source"],
                         "labels resolved before each order")
        prediction = self.client.post("/api/v1/predict", json={
            "business_id": "shop_raw", "order": API_SAMPLE_ORDER,
        })
        self.assertEqual(prediction.status_code, 200)
        self.assertIn(prediction.get_json()["pincode_rate_source"],
                      {"business_pincode_history", "business_global_fallback"})

    def test_invalid_training_id_is_rejected(self):
        response = self.client.post("/api/v1/train", json={
            "business_id": "../escape", "csv": "a,b\n1,2\n",
        })
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.get_json()["error"], "invalid_business_id")

    def test_api_key_protects_prediction_when_configured(self):
        with patch.dict("os.environ", {"DISPATCHGATE_API_KEY": "test-secret"}):
            client = create_app(project_root=self.project_root).test_client()
        body = {"order": API_SAMPLE_ORDER}
        unauthorized = client.post("/api/v1/predict", json=body)
        authorized = client.post("/api/v1/predict", json=body,
                                 headers={"X-API-Key": "test-secret"})
        self.assertEqual(unauthorized.status_code, 401)
        self.assertEqual(authorized.status_code, 200)

    def test_required_api_key_misconfiguration_fails_closed(self):
        with patch.dict("os.environ", {"DISPATCHGATE_REQUIRE_API_KEY": "true"}, clear=True):
            client = create_app(project_root=self.project_root).test_client()
        response = client.post("/api/v1/predict", json={"order": API_SAMPLE_ORDER})
        self.assertEqual(response.status_code, 503)


if __name__ == "__main__":
    unittest.main()
