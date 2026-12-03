# Database design

SQLite local file `backend/data/demo.db` is created from `backend/src/schema.sql` and `seed.js`. Commit schema and seed, never the local database. Money is stored in integer cents.

| Table | Main fields / constraints |
|---|---|
| users | id, unique email, password_hash, role, created_at |
| products | id, unique name, price_cents, station, available |
| stock_items | id, unique name, qty >= 0, unit, reorder_level |
| recipes | product_id, stock_item_id, units_needed; composite key |
| orders | id, created_by, status, subtotal_cents, total_cents, created_at, paid_at |
| order_items | id, order_id, product_id, qty, unit_price_cents |
| payments | id, unique order_id, MOCK_ONLY mode, amount_cents, approved status |
| stock_movements | id, stock_item_id, optional order_id, changed_by, delta, reason, created_at |
| audit_logs | id, user_id, action, target_type, target_id, created_at |

```mermaid
erDiagram
  USERS ||--o{ ORDERS : creates
  ORDERS ||--o{ ORDER_ITEMS : contains
  PRODUCTS ||--o{ ORDER_ITEMS : appears_in
  PRODUCTS ||--o{ RECIPES : requires
  STOCK_ITEMS ||--o{ RECIPES : ingredient
  ORDERS ||--o| PAYMENTS : has
  STOCK_ITEMS ||--o{ STOCK_MOVEMENTS : changes
  ORDERS o|--o{ STOCK_MOVEMENTS : causes
  USERS o|--o{ STOCK_MOVEMENTS : records
  USERS o|--o{ AUDIT_LOGS : performs
```

## Seeded sample data

| Product | Price | Station | Recipe |
|---|---:|---|---|
| Burger | $12.99 | kitchen | 1 bun + 1 patty |
| Beer | $6.00 | bar | 1 beer bottle |
| Soda | $3.00 | bar | 1 soda can |

| Stock item | Initial quantity | Reorder level |
|---|---:|---:|
| Buns | 25 | 5 |
| Patties | 25 | 5 |
| Beer Bottles | 20 | 6 |
| Soda Cans | 30 | 5 |

These are initial seed values, not current inventory. Foreign keys and stock constraints protect consistency. Sale movements have a unique partial index on order, stock item and reason. Receiving/waste adjustments log actor and signed delta; adjustment requests have no idempotency key.

<!-- PHASE-F-PUBLISH-V1 -->
## Phase F schema extension

`tab_alerts` is created if absent by management initialization. Fields: `id`, `order_id` (orders foreign key), `severity` (warning/critical), `threshold_minutes`, `created_at`, nullable `acknowledged_by` (users foreign key), nullable `acknowledged_at`. Unique `(order_id, severity)` prevents repeated alerts. Alert creation and acknowledgment are recorded in `audit_logs`. Active alerts are filtered by order status; historical records remain. No real card details are stored. Advanced forecasting uses existing order, recipe, stock and stock-movement records. Existing database data is preserved.
