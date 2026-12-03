# Project milestones and development roadmap

Original proposal deadline: December 13, 2026. Track actual dates and evidence, not assumed completion.

## All 31 steps

| Phase | Step | Task | GitHub evidence |
|---|---:|---|---|
| A | 1 | Install and check development tools | Setup instructions; verified tool versions |
| A | 2 | Open existing GitHub repository | README, branch, original license and user stories |
| A | 3 | Create a GitHub task list | M1–M9 issues and acceptance criteria |
| A | 4 | Organize files and starter | Source tree, .gitignore and build guide |
| B | 5 | Install backend packages | backend/package.json and package-lock.json |
| B | 6 | Configure backend environment | backend/.env.example; private settings excluded |
| B | 7 | Create database and demo users | schema.sql, db.js, seed.js |
| B | 8 | Start backend and health check | server.js; health test evidence |
| B | 9 | Test employee authentication | Login API; 401 and role tests |
| B | 10 | Test menu and customer order | Products/orders API; price validation |
| B | 11 | Test kitchen communication | Status transitions; station tests |
| B | 12 | Complete mock payment and receipt | Checkout, receipt and duplicate-payment evidence |
| B | 13 | Verify inventory, reports and forecasting | Reports, stock and forecast API tests |
| B | 14 | Test receiving stock and waste | Adjustment API; negative-stock rejection |
| C | 15 | Create Expo app | mobile manifest, lockfile, Expo config, assets |
| C | 16 | Connect phone to backend | connection-test.tsx, mobile/.env.example |
| C | 17 | Connect login to employee database | index.tsx, api.ts |
| C | 18 | Navigation and dashboards | _layout.tsx, dashboard.tsx, SessionContext.tsx |
| C | 19 | POS menu and shopping cart | menu.tsx; quantity and subtotal checks |
| C | 20 | Customer order submission | menu.tsx, order.tsx; persistence checks |
| C | 21 | Kitchen and bartender queues | kitchen.tsx; status updates, polling |
| C | 22 | Checkout and receipts | checkout.tsx; duplicate and stock tests |
| C | 23 | Manager inventory | inventory.tsx; receive, waste, adjustment tests |
| C | 24 | Sales reports and inventory forecast | reports.tsx, forecast.tsx; report and forecast tests |
| D | 25 | Run forecast tests | forecast.test.js; actual local test output |
| D | 26 | Test complete system | TEST_PLAN.md and TEST_RESULTS.md |
| D | 27 | Review security | SECURITY.md; evidence and unresolved risks |
| D | 28 | Rehearse presentation | DEMO_SCRIPT.md; actual screenshots |
| E | 29 | Commit after each working feature | Git commit history |
| E | 30 | Update README | Project purpose, setup, features, testing, limitations |
| E | 31 | Complete documentation and milestones | FINAL_REPORT.md, issue links and acceptance criteria |

## GitHub Issues (copy each heading and checklist into a separate issue)

### M1: Requirements, project plan, user stories and designs

Steps: 1–4.

- [ ] Requirements, user stories and designs are documented; tools work and repository is organized.
- [ ] Link source files and commit SHA.
- [ ] Link observed test results and screenshots where applicable.
- [ ] Record remaining limitations; close only after acceptance criteria pass.

Issue link: TBD

### M2: Expo app, phone and login interface

Steps: 15–17.

- [ ] Expo opens on phone; connection and login UI work.
- [ ] Link source files and commit SHA.
- [ ] Link observed test results and screenshots where applicable.
- [ ] Record remaining limitations; close only after acceptance criteria pass.

Issue link: TBD

### M3: Database, backend, employee login and roles

Steps: 5–9, 17–18.

- [ ] Schema and seed recreate demo; valid login works; invalid/unauthorized requests rejected.
- [ ] Link source files and commit SHA.
- [ ] Link observed test results and screenshots where applicable.
- [ ] Record remaining limitations; close only after acceptance criteria pass.

Issue link: TBD

### M4: Menu, cart, order creation and POS

Steps: 10, 19–20.

- [ ] Database menu, subtotal, order confirmation and persistent retrieval work.
- [ ] Link source files and commit SHA.
- [ ] Link observed test results and screenshots where applicable.
- [ ] Record remaining limitations; close only after acceptance criteria pass.

Issue link: TBD

### M5: Inventory automation and stock adjustments

Steps: 13–14, 22–23.

- [ ] Recipe deductions occur once; receiving, waste and adjustment work; negative stock rejected.
- [ ] Link source files and commit SHA.
- [ ] Link observed test results and screenshots where applicable.
- [ ] Record remaining limitations; close only after acceptance criteria pass.

Issue link: TBD

### M6: Sales reports and inventory forecasting

Steps: 13, 24–25.

- [ ] Paid-only totals match database; forecast formula and nonnegative recommendations verified.
- [ ] Link source files and commit SHA.
- [ ] Link observed test results and screenshots where applicable.
- [ ] Record remaining limitations; close only after acceptance criteria pass.

Issue link: TBD

### M7: Kitchen/bar communication and status

Steps: 11, 21.

- [ ] Food/drink queues show correct items and valid preparation transitions.
- [ ] Link source files and commit SHA.
- [ ] Link observed test results and screenshots where applicable.
- [ ] Record remaining limitations; close only after acceptance criteria pass.

Issue link: TBD

### M8: Mock payments, receipts and security review

Steps: 12, 22, 27.

- [ ] Ready-only checkout, demo receipt, duplicate rejection and security review verified.
- [ ] Link source files and commit SHA.
- [ ] Link observed test results and screenshots where applicable.
- [ ] Record remaining limitations; close only after acceptance criteria pass.

Issue link: TBD

### M9: Testing, fixes, documentation and presentation

Steps: 25–31.

- [ ] Tests recorded, issues addressed, demo rehearsed, docs and screenshots committed.
- [ ] Link source files and commit SHA.
- [ ] Link observed test results and screenshots where applicable.
- [ ] Record remaining limitations; close only after acceptance criteria pass.

Issue link: TBD

Suggested labels: mobile, backend, database, inventory, security, documentation, testing, bug. Optional project board: Backlog → Doing → Testing → Done.

<!-- PHASE-F-PUBLISH-V1 -->
## Phase F extension — existing issue links

| Issue | Additional scope |
|---|---|
| [M6 / #6](https://github.com/marilturner/All-in-One/issues/6) | Advanced forecasting and comparison with baseline |
| [M8 / #8](https://github.com/marilturner/All-in-One/issues/8) | Overdue-order monitoring, audit and PCI DSS-inspired policy |
| [M9 / #9](https://github.com/marilturner/All-in-One/issues/9) | Phase F automated checks, manual tests, screenshots and demo |
| [M10 / #10](https://github.com/marilturner/All-in-One/issues/10) | Future production controls, validated forecasting and external data |

Keep issues open until their actual acceptance criteria are verified. See [prepared updates](PHASE_F_ISSUE_UPDATES.md).
