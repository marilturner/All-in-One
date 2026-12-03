# API reference

Local base URL: `http://localhost:4000` on the backend PC; use its LAN IPv4 address on the phone. Authenticated requests send `Authorization: Bearer <token>`. Never commit real tokens.

| Method | Path | Starter permissions | Purpose |
|---|---|---|---|
| GET | `/health` | Public on local network | Connectivity |
| POST | `/auth/login` | Demo credentials | Return token and user |
| GET | `/products` | Signed in | Available menu products |
| POST | `/orders` | Server, bartender, manager, admin | Create order |
| GET | `/orders` | Signed in | Latest 50 matching orders; optional status/station filters |
| GET | `/orders/:id` | Signed in | Order and item details |
| PATCH | `/orders/:id/status` | Kitchen, bartender, manager, admin | Valid preparation transitions; cancellation manager/admin only |
| POST | `/orders/:id/complete` | Server, manager, admin | Complete mock sale, deduct stock once |
| GET | `/orders/:id/receipt` | Signed in | Paid-order receipt |
| GET | `/inventory` | Manager, admin | Stock quantities and low-stock flag |
| POST | `/inventory/adjustments` | Manager, admin | Receive, waste, adjust inventory |
| GET | `/reports/sales` | Manager, admin | UTC daily and product summaries of paid orders |
| GET | `/forecasts/inventory?coverDays=3` | Manager, admin | Historical forecast; integer 1–30 days |

Mobile role visibility is narrower than some backend permissions; there is no seeded admin account. Production requires stricter order ownership and station checks.

## Request and response examples

`POST /orders` body: `{"items":[{"productId":1,"qty":2}]}` (example product ID; query products first). Response: `{"id":12,"status":"submitted","total_cents":2598}` for two seeded burgers. Limits: 1–30 lines, each quantity 1–20. Prices come from backend.

`PATCH /orders/12/status` body: `{"status":"preparing"}`. Then use `ready` when finished. `POST /orders/12/complete` requires ready status and sufficient inventory; returns `order_id`, `status`, `amount_cents`, `payment_mode`.

`POST /inventory/adjustments` body: `{"stockItemId":3,"delta":5,"reason":"received"}`. Response fields `stockItemId`, `quantity`. Delta must be a nonzero integer between -100000 and 100000; waste is negative; received positive.

Reports return `summary` (day, order_count, sales_cents), `byProduct` (name, units_sold, sales_cents) and `note`. Forecast returns an array with stock_item, stock_on_hand, unit, sales_observation_days, cover_days, avgDailyUsage, targetUnits, recommendedOrderUnits.

## Errors

400 invalid input; 401 missing/invalid credentials or token; 403 forbidden role; 404 missing record; 409 invalid state, duplicate payment or insufficient stock; 500 unexpected server error. An interrupted POST may have succeeded: check records before retrying. All examples use fictional values.

<!-- PHASE-F-PUBLISH-V1 -->
## Phase F endpoints (manager/admin JWT required)

| Method | Path | Purpose |
|---|---|---|
| GET | `/forecasts/advanced?coverDays=3&leadDays=0&eventPercent=0` | Demand forecast; integer coverage 1–30, lead 0–7, event -50 to 100 |
| GET | `/compliance/tabs` | Scan and return thresholds, open orders, active alerts and latest 50 historical alerts |
| POST | `/compliance/alerts/:id/acknowledge` | Record manager acknowledgment; rejects missing or resolved alerts |

The original API remains available. The advanced forecast returns `today`, `startDate`, `timezone`, planning inputs and `items` with weekday/daily demand, history, reserves and purchase quantities. Monitoring returns `warningMinutes`, `criticalMinutes`, `checkedAt`, `orders`, `alerts`, `history`. No card data or actual payments are accepted by these features. See `backend/src/management.js` and `mobile/src/lib/management.ts`.
