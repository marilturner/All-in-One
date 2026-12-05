# Customer-facing and engineering diagrams
Illustrative model of the local prototype; verify against actual device behavior. No real payments.

## User flow
```mermaid
flowchart TD
 A[Employee login] --> B{Role}
 B -->|Server| C[Menu and cart]
 C --> D[Submit order]
 B -->|Kitchen or bar| E[Preparation queue]
 D --> E --> F[Ready]
 F --> G[Mock checkout] --> H[Receipt]
 B -->|Manager| I[Inventory, reports, forecasts and alerts]
```
## Swimlane
```mermaid
sequenceDiagram
 participant S as Server
 participant A as API
 participant K as Kitchen or bar
 participant M as Manager
 S->>A: Submit order
 K->>A: Retrieve station queue
 K->>A: Preparing then ready
 S->>A: Mock checkout
 A-->>S: Receipt
 M->>A: Review inventory and sales
 A-->>M: Updated records
```
## High-level and detailed architecture
```mermaid
flowchart LR
 U[Expo mobile screens] --> C[Session and API client]
 C -->|Local HTTP and JWT| E[Express routes]
 E --> V[Role checks and validation]
 V --> O[Order and checkout logic]
 V --> F[Forecast heuristic]
 V --> M[Alert monitoring]
 T[Backend timer] --> M
 O --> D[(SQLite)]
 F --> D
 M --> D
```
## Context DFD
```mermaid
flowchart LR
 S[Server] -->|Orders and checkout requests| P((All-in-One))
 P -->|Order status and receipt| S
 K[Preparation staff] -->|Status updates| P
 P -->|Queue data| K
 M[Manager] -->|Stock adjustments and forecast inputs| P
 P -->|Reports and alerts| M
```
## Level 1 DFD
```mermaid
flowchart LR
 U[Employees] -->|Credentials| A((1 Authenticate))
 A <-->|User records| D1[(Users)]
 A -->|Token| U
 U -->|Order requests| B((2 Manage orders))
 B <-->|Order data| D2[(Orders)]
 U -->|Checkout request| C((3 Mock checkout))
 C <-->|Order state| D2
 C -->|Payment record| D3[(Payments)]
 C -->|Stock movements| D4[(Inventory)]
 M[Manager] -->|Planning inputs| F((4 Forecast and monitor))
 D2 -->|Order history| F
 D4 -->|Stock history| F
 F -->|Recommendations and alerts| M
```
## UML domain model (conceptual, not exact SQL schema)
```mermaid
classDiagram
 Employee --> Order : creates
 Order "1" --> "1..*" OrderItem
 OrderItem --> Product
 Product --> StockItem : recipe usage
 Order "1" --> "0..1" Payment
 Order --> Alert
 Employee --> Alert : acknowledges
```
## UML checkout sequence
```mermaid
sequenceDiagram
 actor Server
 participant API
 participant DB as SQLite
 Server->>API: Checkout ready order
 API->>DB: Begin transaction and check order/stock
 alt Valid and unpaid
 API->>DB: Insert mock payment, deduct stock, mark paid
 API->>DB: Commit
 API-->>Server: Receipt
 else Invalid or already paid
 API->>DB: Rollback
 API-->>Server: Error
 end
```
