# ⛨ DispatchGate

### Know which COD orders will bounce, _before_ they ship.

Advisory RTO risk scoring for Indian D2C brands. One API call, one verdict, zero blocked shipments.

![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-ML_Service-000000?style=for-the-badge&logo=flask&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-Logistic_Regression-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)

---

## Why DispatchGate?

Return-to-Origin (RTO) orders quietly drain margins: you pay shipping twice and get the parcel back. DispatchGate scores every order at checkout so your team can **approve with confidence or send risky ones to manual review**.

> It's a signal, not a gatekeeper. DispatchGate never blocks shipments. You stay in control.

## Highlights

|                             |                                                                                         |
| --------------------------- | --------------------------------------------------------------------------------------- |
| ⚡ **Instant risk scores**  | Score, risk level, and reason codes from a single `POST /api/orders` call               |
| 🧠 **Learns your business** | Upload labelled order history as CSV and get your own retrained model                   |
| 📍 **PIN-aware**            | Send a raw `pincode`; per-PIN RTO history is derived from your past orders, not guessed |
| 🔑 **Scoped API keys**      | `dg_live_...` bearer tokens, stored as SHA-256 hashes                                   |
| 📊 **Merchant dashboard**   | Orders, verdicts, API keys, and calibration runs in one place                           |
| 🛟 **Safe fallback**        | No custom model yet? It falls back to the shared model automatically                    |

## How it works

```mermaid
flowchart LR
    A[Your storefront] -->|POST /api/orders| B[Next.js API]
    B -->|10 checkout features| C[Flask ML service]
    C -->|score + threshold| B
    B --> D[(PostgreSQL)]
    B -->|APPROVE or MANUAL_REVIEW| A
```

## Quick start

```bash
npm install
npx drizzle-kit push      # create the database tables
npm run dev               # http://localhost:3000
```

Add a `.env.local`:

```env
DATABASE_URL=postgresql://...
BETTER_AUTH_SECRET=your_auth_secret
BETTER_AUTH_URL=http://localhost:3000
DISPATCHGATE_ML_URL=https://dispatchgateml.memorymap.space
DISPATCHGATE_ML_API_KEY=your_flask_service_api_key
```

## Score your first order

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer dg_live_your_api_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "payment_method": "COD",
    "order_amount_inr": 1499,
    "pincode": "560001",
    "customer_past_orders": 1,
    "customer_past_rto": 0,
    "address_length": 72,
    "has_house_or_flat_num": 1,
    "is_vague_landmark": 0,
    "city_pincode_mismatch": 0,
    "order_hour": 14
  }'
```

## The 10 signals

`payment_method` · `order_amount_inr` · `pincode` · `customer_past_orders` · `customer_past_rto` · `address_length` · `has_house_or_flat_num` · `is_vague_landmark` · `city_pincode_mismatch` · `order_hour`

## API at a glance

| Endpoint                | What it does                           |
| ----------------------- | -------------------------------------- |
| `POST /api/orders`      | Score and store an order               |
| `GET /api/orders`       | Recent orders and verdicts (up to 100) |
| `POST /api/calibration` | Retrain on your labelled CSV           |
| `GET /api/calibration`  | Past calibration runs                  |
| `POST /api/keys`        | Create an API key (shown once)         |
| `GET /api/keys`         | List key metadata                      |

**Training a custom model?** Your CSV needs an `is_rto` label, 300 to 50,000 rows, at least 30 examples of each class, and a raw `pincode` column. Each upload is a full retrain, and raw rows are not retained.

## Tech stack

**Next.js** (App Router) · **Better Auth** · **Drizzle ORM** · **PostgreSQL (Neon)** · **Tailwind CSS** · **Zod** · **Flask** · **scikit-learn**

## ⚠️ Honest note

The bundled model is trained on a **synthetic dataset** to demonstrate the workflow. Its scores are not validated real-world probabilities. Before relying on it, calibrate with your own labelled orders and compare against real outcomes over time.
