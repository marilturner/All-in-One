# All-in-One

**Automated Inventory and Point-of-Sale System Made Easy**

All-in-One is a mobile point-of-sale (POS) and inventory management prototype for restaurants and bars. It connects employee ordering, kitchen and bar preparation, simulated checkout, inventory tracking, sales reports and inventory purchase recommendations through a shared database.

> Educational local MVP. Payments are simulated (`MOCK_ONLY`). No real funds, card information or customer personal information should be collected. Not production-ready.

<!-- PHASE-G -->
## Quick Links

- [Full Wiki](https://github.com/marilturner/All-in-One/wiki)
- [Project Board](https://github.com/users/marilturner/projects/6)
- [Issues](https://github.com/marilturner/All-in-One/issues)
- [Capstone documentation](docs/capstone/Capstone-Index.md)
- Demo video: pending actual recording

## Project goals

- Reduce manual order communication and stock counting.
- Connect order preparation, checkout and inventory changes.
- Allow managers to review sales and make informed stock purchasing decisions.
- Demonstrate role-based access, validation, persistent records and testing.

## Features and current status

The development walkthrough covers all features below. The developer has reported working authentication, dashboards, POS/cart, order preparation and manager inventory. Checkout and reporting/forecasting have implementation guidance; confirm them locally before claiming completion. See [requirements](docs/REQUIREMENTS.md) and [test results](docs/TEST_RESULTS.md) for verified status.

| Role | Mobile features |
|---|---|
| Server | Create orders, view menu, review cart, submit and retrieve orders, complete demo checkout, view receipts |
| Kitchen | Food order queue, start preparing, mark ready |
| Bartender | Drink order queue, start preparing, mark ready |
| Manager | POS, checkout, saved orders, stock receiving, waste, adjustments, low-stock warnings, sales reports, inventory forecast |

## Technology stack

React Native, Expo, Expo Router, TypeScript, Node.js, Express, SQLite (`better-sqlite3`), JWT, bcryptjs, Zod, dotenv, CORS, Git and GitHub. Development uses VS Code and Expo Go on iPhone.

## Architecture

```mermaid
flowchart LR
  S[Server mobile POS] --> A[Express API]
  K[Kitchen / bar queues] --> A
  M[Manager inventory and reports] --> A
  A --> D[(SQLite)]
  A --> F[Historical forecast]
  D --> F
```

The mobile app uses authenticated HTTP requests. The backend validates inputs, calculates prices, checks roles, records simulated payments and updates SQLite. Checkout deducts recipe ingredients and records the sale in one transaction. Forecasts use a seven-day historical average and reorder-level safety stock.

See [architecture](docs/ARCHITECTURE.md), [API reference](docs/API_REFERENCE.md) and [database](docs/DATABASE.md).

## Repository structure

```text
backend/                Express API, schema, seed and forecast tests
mobile/                 Expo application and screens
docs/                   Requirements, user stories, testing and project reports
```

## Run locally (Windows PowerShell)

Prerequisites: compatible Node.js LTS, npm, Git, VS Code, Expo Go compatible with the project's Expo SDK, and a trusted local network. Use the installed project versions in the lockfiles. Do not use a production database or credentials.

### 1. Clone and install

```powershell
git clone https://github.com/marilturner/All-in-One.git
cd All-in-One
cd backend
npm ci
```

If already cloned, open your existing folder instead. Use `npm install` if the lockfile is not available. The original starter's package.json did not list dependencies, so if your own backend manifest is missing them, run `npm install express cors dotenv better-sqlite3 bcryptjs jsonwebtoken zod` and commit the updated manifest and lockfile. The actual developed manifest should be preserved.

### 2. Configure backend

Copy `.env.example` to `.env` only if it does not already exist:

```powershell
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Edit `.env` locally: set `PORT=4000`, set `JWT_SECRET` to the generated random value and set `DEMO_PASSWORD` to a unique demo password of at least 12 characters. Never commit these values.

For a fresh local database only:

```powershell
npm run seed
npm run dev
```

For an existing working database, skip seeding and simply run `npm run dev`. Seeding inserts missing starter records but does not reset existing passwords or stock.

From another terminal, check `Invoke-RestMethod http://localhost:4000/health`. Expect `status: ok` and `mode: LOCAL_DEMO_MOCK_PAYMENT`.

### 3. Configure mobile

From the repository root:

```powershell
cd mobile
npm ci
```

Use `npm install` if no lockfile exists. Create a local `mobile/.env` (or copy `.env.example` if needed) and set `EXPO_PUBLIC_API_URL=http://YOUR_PC_LAN_IP:4000`. Use your computer's IPv4 address from `ipconfig`, not localhost on a physical phone. Do not put secrets in `EXPO_PUBLIC_*` values.

Keep both devices on a trusted network and allow local network access; use a restricted private-network firewall rule if required. Expo's tunnel does not expose the backend.

```powershell
npx expo start --tunnel --clear
```

Scan the QR code with Expo Go. Keep the backend and Expo terminals running separately. See the [complete build guide](docs/HOW_TO_BUILD_FROM_SCRATCH.md).

## Demo accounts

| Email | Role |
|---|---|
| server@demo.local | Server |
| kitchen@demo.local | Kitchen |
| bartender@demo.local | Bartender |
| manager@demo.local | Manager |

All accounts use the locally configured demo password at initial creation. Passwords are deliberately excluded from this repository.

## Testing

Run `npm test` from `backend/` and `npx tsc --noEmit` from `mobile/`. Follow the [test plan](docs/TEST_PLAN.md) and record actual results in [test results](docs/TEST_RESULTS.md). The original supplied forecast tests passed in an isolated starter check (2/2); local application tests must be recorded separately.

## Demonstration and screenshots

Follow the [employee user guide](docs/USER_GUIDE.md) and [demo script](docs/DEMO_SCRIPT.md). Add actual screenshots to [docs/screenshots](docs/screenshots/), then embed them here with relative Markdown image paths. Do not use placeholder images as evidence of working features.

## Development and documentation

- [Requirements](docs/REQUIREMENTS.md) and [user stories](docs/USER_STORIES.md)
- [Project milestones and all 31 steps](docs/PROJECT_MILESTONES.md)
- [Development log](docs/DEVELOPMENT_LOG.md)
- [Security review](docs/SECURITY.md)
- [Final report](docs/FINAL_REPORT.md)

## Limitations and future work

Local HTTP and permissive development CORS are not production-safe. Payments are simulated, and taxes, tips, discounts, refunds and hardware integrations are not implemented. The demo uses a single preparation status per order; mixed food/drink status updates are blocked by the mobile preparation workflow. Stronger order ownership and station authorization, server-side order/adjustment idempotency, pagination, secure production infrastructure, real payment compliance and independent station tickets are future work. Forecasts use historical averages, not machine learning; they do not place purchase orders.

## Credits and license

Based on the original project proposal, existing user stories, development guide and supplied starter code. Retain the repository's existing LICENSE and original project credits.

<!-- PHASE-F-PUBLISH-V1 -->
## Phase F — Advanced forecasting and compliance (Steps 32–34)

- Advanced forecast: up to 56 completed UTC calendar days, smoothed weekday demand, bounded recent trends, manager-entered event adjustments, supplier lead time, historical waste, open-order reserve and reorder-level safety stock. The original forecast remains available. This is a heuristic, not validated machine learning.
- Manager Compliance & Open Tabs: monitor unpaid submitted/preparing/ready orders; default warning at 60 minutes and critical at 120 minutes; backend checks every 30 seconds while running; persistent deduplicated alerts and manager acknowledgment. No automatic charge, cancellation or inventory deduction.
- PCI DSS v4.0.1-inspired design only: simulated payments; no real card data; tab thresholds are internal business policy, not PCI DSS session-inactivity rules. No formal compliance or certification claim.

[Phase F design and testing](docs/PHASE_F_ADVANCED_FEATURES.md) · [Local automated check results](docs/PHASE_F_AUTOMATED_TESTS.md) · [GitHub issue updates](docs/PHASE_F_ISSUE_UPDATES.md).

## Project Wiki

Complete project documentation is available through the official All-in-One GitHub Wiki.

[View the All-in-One Project Wiki](https://github.com/marilturner/All-in-One/wiki)

The Wiki includes:

- Project overview and requirements
- Installation and setup instructions
- System architecture diagrams
- Database design
- REST API documentation
- Employee user guide
- Inventory management
- Sales reporting
- Advanced forecasting mathematics
- PCI DSS-inspired compliance monitoring
- Testing and quality assurance
- Complete 34-step development history
- Future development roadmap

## Project Milestone Documentation

All ten project milestones are documented through the repository's GitHub Issues.

[View Project Milestones and Development Issues](https://github.com/marilturner/All-in-One/issues)

Development documentation includes retrospective records, implementation details, troubleshooting, automated testing results, current limitations and future enhancements.



## Individual Contribution Summary

Solo project. Based on a 2026-12-05 audit of the 32 leaf stories in [Project #6](https://github.com/users/marilturner/projects/6). Parent milestones, pull requests and future work excluded. This is a provisional snapshot until all completed work and supporting evidence are reconciled.

| Team Member | Total Story Points Completed | Contribution % |
|---|---:|---:|
| Mari Turner (@marilturner) | 0 | N/A |
| **Team Total** | **0** | **N/A** |

