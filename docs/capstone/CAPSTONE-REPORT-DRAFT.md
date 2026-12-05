# All-in-One — CIS 4390 Capstone report (evidence-aware draft)

## Executive summary
All-in-One is a solo educational restaurant and bar POS and inventory prototype combining employee authentication, station queues, simulated checkout, stock movement, sales reports, historical demand forecasting and overdue-order alerts. Payments are MOCK_ONLY; no formal PCI DSS compliance is claimed.

## Customer discovery and validation
Pending real evidence: at least 15 approved anonymized interviews, Airtable interview/hypothesis records, original Guess BMC, evidence-supported Validated BMC, customer pains, beachhead market, value proposition and analysis of pivots. Do not describe assumptions as validated. See [Capstone Wiki](https://github.com/marilturner/All-in-One/wiki).

## Technical design and implementation
React Native/Expo/TypeScript provides the role-based UI; Node/Express handles validation and JWT authentication; SQLite stores transactions and recipe stock movement. The advanced heuristic uses up to 56 completed UTC days, smoothed weekdays, bounded recent trends, manual event uplift, lead time, waste and open-order reserves plus safety stock. The alert system scans unpaid orders every 30 seconds while running, persists warning/critical alerts and manager acknowledgment. No real payment, automatic charge or automatic stock change occurs from monitoring. See [technical docs](https://github.com/marilturner/All-in-One/tree/main/docs).

## Verification
# Phase H automated verification

Test target: [478a6f428a021df12349cd0416441e7415930801](https://github.com/marilturner/All-in-One/commit/478a6f428a021df12349cd0416441e7415930801) on 2026-12-05T03:41:35.155Z. Fresh isolated clone of main; no real database or mobile device used.

Backend suite: Dependency installation failed; see backend-install.log.

TypeScript: Fail/incomplete; see mobile-typescript.log.

| Issue | Automated result | Scope |
|---|---|---|
| #32 | Fail / incomplete | Correction or TypeScript check not verified. |

Manual device tests, real customer research, actual presentation recording and reviewer approval remain separate. Raw logs remain local.


## Project management and individual contribution
Earlier work and estimates were documented retrospectively; no fabricated dates or historical reviews. See [Project #6](https://github.com/users/marilturner/projects/6) and [PR #43](https://github.com/marilturner/All-in-One/pull/43). PR state observed at audit: OPEN; review decision: not recorded.

## Individual Contribution Summary

Solo project. Based on a 2026-12-05 audit of the 32 leaf stories in [Project #6](https://github.com/users/marilturner/projects/6). Parent milestones, pull requests and future work excluded. This is a provisional snapshot until all completed work and supporting evidence are reconciled.

| Team Member | Total Story Points Completed | Contribution % |
|---|---:|---:|
| Mari Turner (@marilturner) | 0 | N/A |
| **Team Total** | **0** | **N/A** |


## Limitations and future work
Local HTTP, broad order visibility, mixed-station status limitations, lack of server-side idempotency for order/stock adjustment requests, no real payments, incomplete accessibility and no validated forecast accuracy. Future work includes secure payment architecture, accessibility, independent station tickets and validated demand models.

## Final deliverables still requiring evidence
- Actual interview and BMC results, hypothesis links and pivot narrative.
- Device regression outcomes and real screenshots.
- Required reviewer approval, evaluator access and release PR.
- Actual presentation video and final review.

## References
- CIS 4390 Capstone Project Guide and documentation rubric (course materials).
- [Repository](https://github.com/marilturner/All-in-One) and [Wiki](https://github.com/marilturner/All-in-One/wiki).
- [PCI SSC document library](https://www.pcisecuritystandards.org/document_library/).
