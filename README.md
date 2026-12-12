# DispatchGate

**Advisory COD Return-to-Origin (RTO) risk scoring platform for Indian D2C brands.**

DispatchGate is a full-stack B2B risk advisory API and merchant dashboard built with **Next.js (App Router)**, **Better Auth**, **Drizzle ORM** and **PostgreSQL (NeonDB)**, paired with an external **Flask ML service** (`https://dispatchgateml.memorymap.space`). It evaluates Cash-on-Delivery (COD) and prepaid order payloads and returns risk scores, risk levels and actionable reason codes. It is strictly an advisory signal: it never blocks shipments or handles physical fulfillment.

---

## Table of Contents

- [Key Capabilities](#key-capabilities)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Order Feature Schema](#order-feature-schema)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Example Usage](#example-usage)

---

## Key Capabilities

- **Advisory risk scoring (`POST /api/orders`):** Evaluates a 10-feature order schema through the Flask ML service. If a per-business model has not been trained yet (`business_model_not_found`), it automatically falls back to the shared saved model. The order and its verdict are stored in PostgreSQL.
- **Order and verdict history (`GET /api/orders`):** Returns saved orders and risk verdicts scoped to the authenticated session user or a `Bearer dg_live_...` API key.
- **CSV calibration and full retraining (`/api/calibration`):** Accepts historical labelled order CSVs and triggers full model retraining on the Flask service (`POST /api/v1/train`). Requirements:
  - an `is_rto` label column
  - 300 to 50,000 rows
  - at least 30 examples per class
  - a `pincode` column (instead of `pincode_rto_rate`)
- **Scoped API keys (`/api/keys`):** Generates and manages `dg_live_...` bearer tokens for external storefronts, backends and webhooks. Keys are stored as SHA-256 hashes, and `lastUsedAt` is tracked.
- **Merchant dashboard and live landing preview:** A protected workspace at `/dashboard`, `/dashboard/keys` and `/dashboard/calibration`, plus an interactive landing page with live scenario verdicts and wrapped JSON previews that never need horizontal scrolling.

---

## Architecture & Tech Stack

| Layer                   | Technology                                                                                   |
| :---------------------- | :------------------------------------------------------------------------------------------- |
| Frontend and API routes | Next.js (App Router), React, Tailwind CSS, Lucide Icons, Zod validation                      |
| Authentication          | Better Auth (`nextCookies()`) with session cookies and `Bearer` API key resolution           |
| Database and ORM        | PostgreSQL (NeonDB) with Drizzle ORM                                                         |
| ML scoring and training | External Flask API (`DISPATCHGATE_ML_URL`, default `https://dispatchgateml.memorymap.space`) |

**Database tables:** `user`, `session`, `account`, `verification`, `apiKeys`, `csvCalibrations`, `orders`

---

## Order Feature Schema

When creating and scoring an order with `POST /api/orders`, send these 10 model feature fields, plus an optional `external_order_id`:

| Field                   | Type                 | Description                                                |
| :---------------------- | :------------------- | :--------------------------------------------------------- |
| `payment_method`        | `"COD" \| "PREPAID"` | Order payment mode                                         |
| `order_amount_inr`      | `number`             | Order value in INR (`> 0`)                                 |
| `pincode`               | `string`             | Delivery PIN code (replaces the legacy `pincode_rto_rate`) |
| `customer_past_orders`  | `integer`            | Historical order count for the customer (`>= 0`)           |
| `customer_past_rto`     | `integer`            | Historical RTO count for the customer (`>= 0`)             |
| `address_length`        | `integer`            | Character length of the shipping address (`>= 1`)          |
| `has_house_or_flat_num` | `0 \| 1`             | Whether a house or flat number is present                  |
| `is_vague_landmark`     | `0 \| 1`             | Whether the address relies on a vague landmark             |
| `city_pincode_mismatch` | `0 \| 1`             | Whether the city and PIN code conflict                     |
| `order_hour`            | `integer`            | Hour of day when the order was placed (`0` to `23`)        |

---

## API Endpoints

### Orders

| Method | Path          | Description                                                                                                                                                                                                        |
| :----- | :------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST` | `/api/orders` | Validates the payload, calls `POST /api/v1/predict` on the Flask ML service (with automatic fallback to the shared model on `business_model_not_found`), saves the order and risk verdict, and returns HTTP `201`. |
| `GET`  | `/api/orders` | Returns up to 100 recent orders and risk verdicts for the authenticated user or API key.                                                                                                                           |

### CSV Calibration and Training

| Method | Path               | Description                                                                                                                                                                                                                                                     |
| :----- | :----------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET`  | `/api/calibration` | Lists past CSV calibration runs for the authenticated user.                                                                                                                                                                                                     |
| `POST` | `/api/calibration` | Accepts CSV data as `multipart/form-data`, `text/csv`, or JSON `{ fileName, csv }`. Computes row and observed RTO stats, triggers full retraining via `POST /api/v1/train` (using the `X-Business-ID` and `X-API-Key` headers), and stores the calibration run. |

### API Keys

| Method | Path        | Description                                                                                      |
| :----- | :---------- | :----------------------------------------------------------------------------------------------- |
| `GET`  | `/api/keys` | Lists API key metadata: `id`, `label`, `keyPrefix`, `isActive`, `lastUsedAt`, `createdAt`.       |
| `POST` | `/api/keys` | Generates a new `dg_live_...` key, stores its SHA-256 hash, and returns the raw secret **once**. |

---

## Environment Variables

Create a `.env.local` file with the following values:

```env
DATABASE_URL=postgresql://...
BETTER_AUTH_SECRET=your_auth_secret
BETTER_AUTH_URL=http://localhost:3000

DISPATCHGATE_ML_URL=https://dispatchgateml.memorymap.space
DISPATCHGATE_ML_API_KEY=your_flask_service_api_key
```

---

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Push the Drizzle schema to PostgreSQL**

   ```bash
   npx drizzle-kit push
   ```

3. **Start the development server**

   ```bash
   npm run dev
   ```

4. **Open the app**

   | Page            | URL                                           |
   | :-------------- | :-------------------------------------------- |
   | Landing page    | <http://localhost:3000>                       |
   | Dashboard       | <http://localhost:3000/dashboard>             |
   | API keys        | <http://localhost:3000/dashboard/keys>        |
   | CSV calibration | <http://localhost:3000/dashboard/calibration> |

---

## Example Usage

### Create and score an order (`POST /api/orders`)

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer dg_live_your_api_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "external_order_id": "ORD-10492",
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

### List stored orders (`GET /api/orders`)

```bash
curl -X GET http://localhost:3000/api/orders \
  -H "Authorization: Bearer dg_live_your_api_key_here"
```
