# Test plan

Use fictional demo accounts on a trusted LAN. Record starting stock, order ID, branch/commit, date, device and observed result. Do not reset existing data; use isolated test data where possible. Run `npm test` in backend and `npx tsc --noEmit` in mobile.

| ID | Test | Expected result |
|---|---|---|
| T01 | Valid server login | Server dashboard opens |
| T02 | Wrong password / missing token | 401; no access |
| T03 | Menu, cart and empty cart | Correct prices/subtotal; no empty order |
| T04 | Submit one burger | Saved ID; submitted; $12.99 at seeded price |
| T05 | Rapid Send Order presses | One intended order; verify database |
| T06 | Kitchen food order | Submitted → preparing → ready |
| T07 | Bartender drink-only order | Correct station items and statuses |
| T08 | Mixed station order | Mobile status actions blocked; limitation documented |
| T09 | Checkout ready burger | Paid; correct mock receipt |
| T10 | Checkout before ready | 409; no payment or stock change |
| T11 | Recipe deduction | One bun and one patty removed |
| T12 | Repeat paid checkout API | 409; one payment and no extra stock change |
| T13 | View receipt repeatedly | No extra sale or deduction |
| T14 | Receive stock +5 | Quantity increases by 5; movement recorded |
| T15 | Waste 2 units | Quantity decreases by 2; movement recorded |
| T16 | Manual adjustment -1 | Quantity decreases by 1 if sufficient stock |
| T17 | Invalid or negative stock adjustment | Rejected; quantity unchanged |
| T18 | Low-stock threshold and zero | Correct warnings at/below threshold |
| T19 | Server manager-endpoint access | 403 for inventory/adjustment/reports/forecast |
| T20 | Sales report before/after paid order | Unpaid excluded; paid counted exactly once |
| T21 | Forecast known input (21,7,3,5,8) | Daily usage 3, target 14, purchase 6 |
| T22 | Forecast coverage and receiving | Period changes target; receiving changes stock, not usage |
| T23 | Forecast minimum zero and rounding | Both supplied tests pass locally |
| T24 | Invalid forecast period | 400 for e.g. coverDays=31 |
| T25 | Restart app and backend | Orders/payments/stock persist after login |
| T26 | Network failure during submission | No blind retries; verify saved records |
| T27 | Automatic queue refresh | New orders/status appear on successful refresh |
| T28 | TypeScript check | npx tsc --noEmit succeeds |
| T29 | Security and clean Git staging | No secrets, database or dependencies tracked |
| T30 | Final end-to-end demo | All 10 demo actions work or limitations documented |

For the duplicate checkout test, first confirm the selected order is already paid; submit a second POST to its completion route and verify HTTP 409 plus unchanged stock. Use the controlled network test procedure from Step 20. For concurrent refresh testing, use two sessions/devices if available. Mark unavailable tests Not tested, not Pass.

<!-- PHASE-F-PUBLISH-V1 -->
## Phase F additional tests

| ID | Test | Expected |
|---|---|---|
| F01 | Run backend npm test | All discovered tests pass |
| F02 | Run local tsc --noEmit | Exit zero |
| F03 | Open both manager screens | Both navigate and load |
| F04 | Compare weekday, lead time, event scenarios and baseline | Values reflect model; limited history disclosed |
| F05 | Test invalid advanced forecast parameters | HTTP 400 |
| F06 | Try new endpoints with server role | HTTP 403 |
| F07 | Demo-only thresholds 1/2 minutes; create unpaid order | Warning then critical, allowing 30-second scan interval |
| F08 | Refresh repeatedly and acknowledge alert | No duplicates; employee/time recorded |
| F09 | Compare order, payment and stock before/after scan | No automatic charge or stock deduction |
| F10 | Complete ready order through normal checkout | Active tab resolves; history remains |
| F11 | Restore default thresholds 60/120 and restart | Normal policy restored |
| F12 | Retest original login, POS, preparation, checkout, inventory and reports | Existing features work |

Follow [Phase F instructions](PHASE_F_ADVANCED_FEATURES.md). Use demo data only. Record observed results and screenshot paths, not assumed passes.
