# User stories

These are implementation-aligned stories derived from the development guide; keep original user-story materials as well. Each acceptance criterion requires local verification.

| ID | As a… I want… so that… | Acceptance criteria |
|---|---|---|
| US01 | Employee, sign in securely, so I can use my role's features | Correct credentials open the correct dashboard; wrong password rejected; logout clears session |
| US02 | Server, select products and quantities, so I can take orders | Menu uses database prices; quantities update subtotal; empty cart cannot submit |
| US03 | Server, submit and retrieve an order, so I can track it | Saved ID, submitted status and total; cart clears after success; order survives restart |
| US04 | Kitchen employee, view food orders, so I can prepare them | Food items displayed; submitted → preparing → ready |
| US05 | Bartender, view drink orders, so I can prepare them | Drink items displayed; valid status updates; mixed orders explicitly limited |
| US06 | Server, complete a simulated sale, so I can close a ready order | Only ready orders paid; receipt labeled mock; duplicate request rejected |
| US07 | Manager, see stock and reorder alerts, so I can plan replenishment | Current quantities and thresholds displayed; zero stock distinguished |
| US08 | Manager, receive stock and record waste, so stock reflects operations | Correct signed changes, movement records, no negative quantity |
| US09 | Manager, make manual corrections, so inventory matches physical count | Positive and negative integer deltas accepted when valid |
| US10 | Manager, review paid sales, so I can monitor performance | Total revenue, paid orders and product quantities match database |
| US11 | Manager, see forecast purchases, so I can plan stock | Coverage 1–30 days supported by backend; recommendation is nonnegative and formula reproducible |
| US12 | Manager, restrict sensitive operations, so regular staff cannot change stock | Backend denies unauthorized inventory/report/forecast requests with 403 |
