# All-in-One — Final project report (draft)

**Project:** Automated Inventory and Point-of-Sale System Made Easy  
**Submission deadline in original proposal:** December 13, 2026  
**Author / course / instructor / submission date:** [Complete before submission]

## 1. Executive summary

All-in-One is a classroom MVP that combines mobile POS, preparation queues and inventory management for restaurants and bars. The design connects employee roles, customer orders, simulated checkout, stock changes and sales analysis in a shared SQLite database. The objective is to reduce fragmented manual workflows and demonstrate a connected software system. No real payments are processed.

## 2. Requirements and scope

The implementation walkthrough covers authentication, role dashboards, ordering, kitchen/bar communication, mock checkout and receipts, recipe-based stock deduction, manager inventory changes, sales reports and historical forecasting. See REQUIREMENTS.md and USER_STORIES.md for acceptance criteria and verification status. Preserve original proposal and user stories for traceability.

## 3. Design and implementation

The system uses Expo/React Native and TypeScript on the phone, an Express API on the PC and SQLite for persistent storage. Authentication uses bcrypt password hashing and JWT role claims. Server-side validation and role checks control sensitive operations. Checkout uses a database transaction and uniqueness constraints to prevent repeated payment and stock deduction. Forecasting uses historical seven-day ingredient usage, coverage days and reorder-level safety stock. See ARCHITECTURE.md and DATABASE.md.

## 4. Development process

Phases A–E cover development setup, backend, mobile application, testing and documentation. The 31-step roadmap and nine milestones are documented in PROJECT_MILESTONES.md. The development log records implementation guidance and known fixes, including correct Expo working directory, singular mobile order route and removal of automatic checkout scrolling to resolve TS2339.

## 5. Testing and evaluation

The supplied starter's two forecast unit tests passed in an isolated environment. This does not establish that the current local application passes. Add observed local results from TEST_RESULTS.md, the commit tested, actual screenshots and outstanding defects here. Compare paid order totals and stock deductions directly against SQLite. Record any failed or untested requirements.

**Local test summary:** [Total run / passed / failed / not tested]  
**Tested commit and device:** [Fill in]  
**Demo outcome:** [Fill in]

## 6. Challenges and lessons learned

Managing separate backend/mobile terminals, keeping API and navigation paths distinct, resolving TypeScript reference types, handling uncertain network responses, and keeping authoritative prices and inventory calculations in the backend were important implementation considerations. Add your actual experiences and solutions.

## 7. Limitations and future enhancements

The prototype is local and uses mock payments, a single order-level preparation status and broad order access. It needs production security, stronger authorization, order/adjustment idempotency, pagination, independent preparation tickets, real processor integration and compliance work before deployment. Forecasts are historical estimates and do not include advanced predictive models or supplier automation.

## 8. Conclusion

The project demonstrates the design of a connected POS/inventory workflow. Final claims of functionality and completion should be based on recorded local tests and the demonstration. [Add final evaluation after Phase D and E are finished.]

## 9. References and appendices

- Original project proposal and user stories (retain and link approved copies).
- Original development guide and starter package.
- Repository: https://github.com/marilturner/All-in-One
- API, schema, security review, test plan, results and screenshots in docs/.
- Official Expo, Express, SQLite and GitHub documentation as consulted during development.

<!-- PHASE-F-PUBLISH-V1 -->
## Phase F — Advanced features extension

The prototype extends its basic seven-day forecast with a weekday-sensitive statistical heuristic using up to 56 completed UTC days, trend adjustment, manager-entered event scenarios, supplier lead time, waste allowance, open-order reserve and reorder-level safety stock. This provides a more detailed purchase-planning estimate, not a validated accuracy improvement. Sparse historical data and closures may bias estimates; no external event or weather feed is used.

The compliance dashboard illustrates manager-controlled exception monitoring of unpaid orders. Persistent alerts and acknowledgments support accountability without charging customers or changing inventory automatically. This is a theoretical PCI DSS-inspired educational extension, not PCI DSS validation. See [Phase F design](PHASE_F_ADVANCED_FEATURES.md), [automated results](PHASE_F_AUTOMATED_TESTS.md) and [manual results](TEST_RESULTS.md). Final outcome and verification dates must reflect actual observed evidence.
