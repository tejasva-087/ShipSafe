# DispatchGate ML

DispatchGate estimates the chance that a D2C order will become a return to origin (RTO) before dispatch. The current project is a reproducible **synthetic-data demonstration** of the ML workflow; it is not a production risk service and its scores are not validated real-world likelihoods.

## Current dataset

`data/raw/cod_rto_dataset.csv` is the preserved V1 synthetic dataset: 10,000 rows, 10 checkout-time features, and the `is_rto` target. The observed target rate is 22.65%. The validation report found no missing values, exact duplicate rows, invalid domains, or impossible customer history counts.

V1 was generated independently row by row. It contains no persistent customer IDs, PIN identities, or order timestamps. The customer history and PIN RTO rate therefore cannot be verified as historical, leakage-safe aggregates. A stratified random split is used for this initial pipeline; it is not a chronological evaluation. No V2 dataset is included or substituted. Before real use, replace V1 with labelled order data and rebuild these history features using past orders only.

## Features and model

The model uses `payment_method`, `order_amount_inr`, `pincode_rto_rate`, `customer_past_orders`, `customer_past_rto`, `address_length`, `has_house_or_flat_num`, `is_vague_landmark`, `city_pincode_mismatch`, and `order_hour`. These are intended to be known before dispatch. Do not use post-dispatch outcomes or derive current-order features from its outcome.

The saved pipeline imputes numeric fields, scales them, imputes and one-hot encodes payment method, and applies Logistic Regression. A Random Forest is compared on the same training and validation splits. The model and threshold are selected using validation only: maximize RTO recall with manual review capped at 35% of validation orders; ties prefer precision and then PR-AUC. The selected threshold is 0.24. The final test set is scored only by `src/evaluate.py` after selection.

The pipeline is stored in `models/logistic_regression.joblib`; `models/decision_config.json`, `models/feature_schema.json`, and `models/metadata.json` record the schema, threshold, dataset fingerprint, version, and training configuration. Keep these files together. Joblib files should only be loaded from a trusted source.

## Setup and commands

Use the existing Python environment. Dependencies are listed in `requirements.txt`.

```bash
.venv/bin/python src/check_data.py
.venv/bin/python src/eda.py
.venv/bin/python src/train.py
.venv/bin/python src/evaluate.py
.venv/bin/python src/predict.py --example
.venv/bin/python -m unittest discover -s tests -v
```

Training fits candidate pipelines and chooses a model and threshold using the validation split. It does not score the test set. Run evaluation once after training to produce the frozen model's test report. `src/check_data.py` writes a data profile with domain checks, distributions, IQR outlier screens, feature-target correlations, and synthetic-data caveats.

Run `src/eda.py` to save three plots under `reports/figures/` and summary statistics to `reports/eda_summary.json`. Open `notebooks/01_eda.ipynb` from the project root or in VS Code/Jupyter for interactive target, payment, order amount, and feature relationship exploration. Findings are descriptive of synthetic data only.

## Prediction

Score the built-in example:

```bash
.venv/bin/python src/predict.py --example
```

Or pass a JSON object containing exactly the 10 features, either inline or in a file:

```bash
.venv/bin/python src/predict.py --input '{"payment_method":"COD","order_amount_inr":1499,"pincode_rto_rate":0.18,"customer_past_orders":1,"customer_past_rto":0,"address_length":72,"has_house_or_flat_num":1,"is_vague_landmark":0,"city_pincode_mismatch":0,"order_hour":14}'
```

The response includes the estimated model score, threshold, version, and either `APPROVE` or `MANUAL_REVIEW`. The score is an estimate from the synthetic model, not a demonstrated real-world probability. The selected threshold is a configurable operating point, not an automatic block decision.

## Flask API

Flask serves the shared saved model and can train a separate, versioned model from a business's labelled CSV. Install the listed dependencies, then start the local development server:

```bash
.venv/bin/python -m src.api
```

The service binds to `127.0.0.1:5000` by default.

| Method and path | Purpose |
|---|---|
| `GET /health` | Readiness and loaded model version |
| `GET /api/v1/schema` | Input fields, decision threshold, and example body |
| `POST /api/v1/predict` | Score one order and return the decision |
| `POST /api/v1/train` | Train and register a versioned model from one business's CSV |
| `GET /api/v1/models/<business_id>` | Read that business model's validation and test metrics |

Example request:

```bash
curl -X POST http://127.0.0.1:5000/api/v1/predict \
  -H 'Content-Type: application/json' \
  -d '{"order":{"payment_method":"COD","order_amount_inr":1499,"pincode_rto_rate":0.18,"customer_past_orders":1,"customer_past_rto":0,"address_length":72,"has_house_or_flat_num":1,"is_vague_landmark":0,"city_pincode_mismatch":0,"order_hour":14}}'
```

Malformed input returns a JSON error with HTTP 400; unsupported content types return 415; an unavailable model returns 503. Request bodies are limited to 20 MB. The built-in Flask server is for local development; use a production WSGI server and add the deployment's authentication, TLS, and network controls before exposing the service outside localhost.

### Train from a business CSV

Training data must contain the same 10 feature columns listed above and an `is_rto` label (0 or 1) for each completed order. It must have 300–50,000 rows, at least 30 examples of each label, and pass the same feature-domain checks. An optional `order_timestamp` column is used only to make chronological splits; it is excluded from model features. Without it, the endpoint uses stratified random splits and reports that limitation. Customer/PIN history inputs still must have been calculated using earlier orders only.

Each call is a **full retrain from the CSV submitted in that call**. Submit the business's complete labelled history for each retrain; the endpoint does not append new rows to a previously stored dataset or incrementally update model weights. Raw uploaded CSV rows are not retained; only versioned model artifacts and summary metadata are saved. Send raw CSV bytes in the request body and identify the business in a header:

```bash
curl -X POST http://127.0.0.1:5000/api/v1/train \
  -H 'Content-Type: text/csv' \
  -H 'X-Business-ID: shop_42' \
  --data-binary @business_orders.csv
```

Alternatively, send JSON with `business_id` and a `csv` string. The response includes the chosen model, threshold, validation comparison, and one final holdout test evaluation. Each business gets its own versioned model under `models/businesses/<business_id>/`; uploads do not replace the shared model or other businesses' models. The newest model version becomes active for that business. To use it, include `business_id` alongside `order` in `/api/v1/predict`. The model-status endpoint returns the saved metrics.

Training runs synchronously in the API process and does not guarantee better future predictions. Compare its holdout results with later real orders and recheck precision, recall, review volume, and calibration over time. The current endpoint uses a random split when no timestamp is supplied. Localhost is the only configured bind address; do not expose a training endpoint publicly without authentication, tenant authorization, and abuse/resource controls.

## Evaluation snapshot

The current frozen V1 evaluation contains 2,000 held-out rows. With the validation-selected 0.24 threshold:

| Measure | Test result |
|---|---:|
| RTO precision | 43.6% |
| RTO recall | 64.5% |
| F1 | 52.0% |
| ROC-AUC | 0.763 |
| PR-AUC | 0.525 |
| Manual review rate | 33.5% |
| False positives | 378 |
| False negatives | 161 |
| Brier score | 0.143 |
| Expected calibration error (10 bins) | 0.012 |

Confusion matrix (`actual` rows; `predicted` columns): 1,169 true non-RTO approvals, 378 false positive reviews, 161 missed RTOs, and 292 caught RTOs. Calibration bins, Brier score, log loss, and expected calibration error are in `reports/selected_model_evaluation.json` and `reports/test_calibration.csv`; these diagnostics are synthetic holdout evidence, not external calibration. The highest score bins have few examples, so their observed rates are noisy. Validation threshold tradeoffs are in `reports/validation_thresholds.json`.

## Limitations and next ML step

- The target was generated synthetically; the generator is not present in this project, so its label formula cannot be audited here.
- Independent row generation can create artificial or weak feature-target patterns and does not model repeat customers or PIN histories.
- The 20% test split is random and stratified, not time-based, because V1 has no timestamp.
- Calibration and discrimination on synthetic labels do not demonstrate performance on a brand's traffic.
- Before operational use, train and validate on real labelled orders, verify every feature is available at decision time, calculate customer/PIN aggregates from prior orders only, and evaluate chronologically and by brand. Reassess calibration and the review threshold against real operating costs.

The generated validation, test, and data profile reports live in `reports/`. Existing pre-run model and report artifacts were backed up under `backups/pre_pipeline_20261213/` before retraining.
