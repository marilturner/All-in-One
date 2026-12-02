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
