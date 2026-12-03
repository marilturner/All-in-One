# Architecture

## Three-tier local prototype

```mermaid
flowchart TD
  U[Employee] --> E[Expo Router / React Native screens]
  E --> S[SessionContext and API client]
  S -->|HTTP and JWT bearer token| A[Express API]
  A --> V[Authentication, role checks, Zod validation]
  V --> D[(SQLite)]
  V --> F[Historical forecast function]
  D --> F
  F --> A
```

## Mobile screen mapping

| Screen | Responsibilities |
|---|---|
| index.tsx | Login |
| connection-test.tsx | Backend connectivity |
| dashboard.tsx | Role-based navigation and sign-out |
| menu.tsx | Menu, cart, review, send order and confirmation |
| order.tsx | Saved orders and details; refresh statuses |
| kitchen.tsx | Kitchen and bartender preparation queues |
| checkout.tsx | Ready-order simulated checkout and receipts |
| inventory.tsx | Manager stock list and adjustments |
| reports.tsx | Paid sales summaries |
| forecast.tsx | Historical purchasing recommendations |
| _layout.tsx | Session provider and navigation stack |

## Order state machine

```mermaid
stateDiagram-v2
    [*] --> submitted
    submitted --> preparing
    preparing --> ready
    ready --> paid: Mock checkout
    submitted --> cancelled: Manager/admin
    preparing --> cancelled: Manager/admin
    ready --> cancelled: Manager/admin
```

Cancellation exists in the backend but does not have a dedicated mobile workflow in the provided steps. Kitchen and bar share one order-level status. The mobile queue blocks mixed-station updates; use separate station orders for the demonstration.

## Checkout transaction

The backend checks the order is ready, aggregates recipe requirements, checks available stock, inserts a unique payment, subtracts stock, records sale movements, marks the order paid and logs the action in one immediate SQLite transaction. Receipt retrieval is read-only. The unique payment order ID and unique sale movement index provide duplicate-checkout safeguards.

## Forecast

The backend sums recipe usage from paid orders within the preceding seven days. Average daily usage = usage / 7. Target = ceil(daily usage × coverage days + reorder level). Recommended purchase = max(0, target − stock on hand). Backend uses the unrounded average to calculate targets. Coverage accepts integer 1–30 days. This is a historical average, not machine learning.

See [API reference](API_REFERENCE.md) and [database](DATABASE.md). The architecture reflects the starter and walkthrough, not a verified deployed system.

<!-- PHASE-F-PUBLISH-V1 -->
## Phase F extension

```mermaid
flowchart TD
  M[Manager dashboard] --> F[Advanced forecast screen]
  M --> C[Compliance screen]
  F --> API[Manager/admin API guard]
  C --> API
  API --> H[Weekday demand heuristic]
  API --> A[Alert scan and acknowledgment]
  T[30-second backend timer] --> A
  H --> DB[(SQLite stock movements and orders)]
  A --> DB
```

The baseline forecast, existing checkout and other employee features remain separate. The timer only operates while the backend runs. No card integration or production compliance validation is included.
