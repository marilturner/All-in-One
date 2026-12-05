# Technical Design and Technology Selection

The following rationale explains the choices evident in the repository; it is a retrospective engineering rationale, not a contemporaneous decision log.

| Technology | Why appropriate for the local educational prototype | Trade-off |
|---|---|---|
| React Native and Expo | Shared mobile UI and rapid device iteration with Expo Go | SDK compatibility; device-specific testing required |
| Expo Router and TypeScript | File-based navigation and static checks for API/UI contracts | Route types need regeneration; static checking is not runtime proof |
| Express and Node.js | Small HTTP API with shared JavaScript ecosystem | Production deployment needs hardening, monitoring and scaling |
| SQLite / better-sqlite3 | Local relational storage and atomic checkout without separate DB service | Single-writer characteristics and local storage; future multi-location design differs |
| bcryptjs and JWT | Password hashing and authenticated role claims for demo | Production needs revocation, appropriate session controls and encrypted transport |
| Zod | Validate untrusted API inputs before database operations | Does not replace authorization or all business validation |
| GitHub | Traceable issues, branches, reviews, documentation and test evidence | Historic direct commits cannot be retroactively converted into genuine reviewed PRs |

Three-tier design: mobile presentation, Express application services, SQLite data storage. Prices and checkout deductions are authoritative on the backend. Advanced forecasts use historical heuristic calculations, not trained ML. The compliance monitor uses internal overdue-order policy, not real card authorizations or PCI DSS certification.

See [architecture](https://github.com/marilturner/All-in-One/blob/main/docs/ARCHITECTURE.md), [database](https://github.com/marilturner/All-in-One/blob/main/docs/DATABASE.md), [API](https://github.com/marilturner/All-in-One/blob/main/docs/API_REFERENCE.md), and [engineering diagrams](Capstone-Engineering-Diagrams).
