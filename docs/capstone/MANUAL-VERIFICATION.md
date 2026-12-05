# Manual verification checklist — fill with observed results only

The automated checks use a separate published-source clone. They do not prove mobile UI or final security acceptance. Use the existing working local app on a trusted network. Confirm your active branch and commit (`git status`, `git rev-parse HEAD`), never reset your database for evidence. Record the date, device/OS, commit and observed results with screenshot links in `docs/TEST_RESULTS.md` using the approved branch/PR workflow.

| Issue | Perform on device or review | Actual result / evidence | Status |
|---|---|---|---|
| #11 | Compare requirements and exclusions with original proposal | Pending | Not verified |
| #12 | Review layout, README setup and milestones | Pending | Not verified |
| #13 | Phone health check, connectivity error behavior | Pending | Not verified |
| #14 | Four role dashboards, route navigation, sign-out | Pending | Not verified |
| #17 | Menu price against DB, quantity and subtotal, empty cart | Pending | Not verified |
| #18 | Save order, retrieve after backend restart, backend price and retry caveat | Pending | Not verified |
| #20 | Receive +5, waste -2, adjustment -1, invalid/negative stock rejection and low-stock indicator | Pending | Not verified |
| #21 | Paid-only sales and product totals versus DB, refresh | Pending | Not verified |
| #25 | Advanced screen opens, parameters recalculate, history limitations | Pending | Not verified |
| #26 | Separate food/drink station queues and status transitions, mixed-station restriction | Pending | Not verified |
| #29 | Manager acknowledges warning; actor/time and active vs history behavior | Pending | Not verified |
| #30 | Review security document: mock mode, internal thresholds, limitations and future controls | Pending | Not verified |
| #33 | Instructor-approved actual issue-linked PR review | Pending | Not verified |
| #34 | Fifteen genuine anonymized interviews with Airtable links and insights | Pending | Not verified |
| #35 | Both BMCs and actual interview-linked hypotheses, justified pivot | Pending | Not verified |
| #36 | Render and review required user flow, swimlane, architecture, DFD and UML diagrams in Wiki | Pending | Not verified |
| #37 | Final academic report, navigation, board and demo links, accurate contribution ledger last in README | Pending | Not verified |
| #38 | Complete full original and Phase F manual test plan, record all results and screenshots | Pending | Not verified |
| #39 | Real preliminary 30-minute recording and timed rehearsal | Pending | Not verified |
| #40 | Confirm evaluator access/invitations and reconcile contribution ledger | Pending | Not verified |

For live alerts, use the existing documented local demonstration procedure (temporary warning=1 minute, critical=2 minutes, restart backend, test a fictional unpaid order, wait for scan, acknowledge, checkout normally after ready, confirm history; restore original settings and restart). Do not upload `.env` or show private values. Keep the future issues #41/#42 open. Parent milestones and pull requests do not count duplicate Story Points.
