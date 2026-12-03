# Requirements

Scope: classroom MVP, fictional employees and mock payments. This is a working-scope checklist, not a claim of final test completion.

| ID | Requirement | Steps | Status |
|---|---|---|---|
| R01 | Authentication, role dashboards and logout | 17–18 | Reported working; verify role enforcement |
| R02 | Database-driven POS menu and cart | 19 | Reported working |
| R03 | Order submission and persistent history | 20 | Implemented in walkthrough; verify locally |
| R04 | Kitchen and bartender queues and transitions | 21 | Reported working |
| R05 | Ready-only simulated checkout and receipt | 22 | Implementation supplied; final test pending |
| R06 | Recipe-based deduction and duplicate checkout protection | 22 | Implementation supplied; final test pending |
| R07 | Manager inventory, receiving, waste and adjustment | 23 | Reported working |
| R08 | Low-stock and out-of-stock indicators | 23 | Implementation supplied; boundary test pending |
| R09 | Paid-only sales reports | 24 | Implementation supplied; verify locally |
| R10 | Seven-day inventory forecast, configurable coverage | 24 | Implementation supplied; verify locally |
| R11 | Role checks, input validation and audit records | 5–14, 27 | Starter contains controls; local security review pending |
| R12 | Final test evidence, documentation and demo | 25–31 | Pending final verification |

## Nonfunctional requirements

- Keep secrets out of Git; validate all sensitive backend requests.
- Persist orders and stock changes in SQLite; record money in integer cents.
- Prevent negative inventory and repeated checkout deductions.
- Provide loading, error and confirmation messages.
- Run on the existing Expo Go development environment.

## Out of scope / future work

Real payment processing, standalone deployment, refunds, hardware integration, independent mixed-station tickets, per-user ownership policies, server-side idempotency for new orders and adjustments, supplier purchasing, advanced demand prediction. Retain original proposal requirements and explicitly identify any deferred items.

<!-- PHASE-F-PUBLISH-V1 -->
## Phase F requirements

| ID | Requirement | Verification |
|---|---|---|
| F32-1 | Manager can compare basic and advanced forecasts | Pending device test |
| F32-2 | Forecast considers historical weekday demand, trend, event, lead time, waste, open orders and safety stock | Automated and manual checks required |
| F32-3 | Forecast validates inputs, reports limited history and never recommends negative purchases | Checks required |
| F33-1 | Manager-only monitor lists unpaid orders and persists warning/critical alerts | Checks required |
| F33-2 | Alerts deduplicate, escalate and support manager acknowledgment | Checks required |
| F33-3 | Alert monitoring never automatically charges, cancels or deducts inventory | Checks required |
| F34-1 | Verify original features and new API authorization; record test evidence | Pending |

All payments remain simulated; PCI DSS-inspired controls are theoretical.
