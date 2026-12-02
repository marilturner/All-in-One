# Automated Inventory and Point-of-Sale System

An all-in-one mobile application designed for bars and restaurants, combining Point-of-Sale (POS), inventory management, sales tracking, employee management, FOH/BOH communication, and inventory forecasting.

**Project Status:** Work in Progress

## Project Overview

The goal of this project is to develop a mobile application for the service industry, with a primary focus on bars and restaurants.

The application aims to combine multiple business operations into one platform that can be installed on smartphones and tablets.

Instead of relying on multiple applications and devices, employees will be able to manage orders, inventory, sales, and communication through a single system.

## Main Features

### 1. Point-of-Sale (POS)
- Employee login and authentication.
- Create customer orders.
- Select and modify menu items.
- Apply discounts and adjustments.
- Send orders to the kitchen or bar.
- Process customer payments.
- Generate receipts.
- Record completed sales.
- Process refunds and voids based on permissions.

### 2. Inventory Management
- Track current inventory levels.
- Automatically deduct inventory when sales are completed.
- Perform inventory counts.
- Track damaged and wasted products.
- Identify low-stock items.
- Record received inventory.
- Establish minimum inventory levels.

### 3. Sales Forecasting
- Analyze historical sales data.
- Identify sales trends and patterns.
- Recommend appropriate inventory levels.
- Use statistical forecasting methods initially.
- Explore machine-learning techniques in future versions.

For example, if historical data shows increased beer sales during hot summer evenings, the system could recommend stocking additional beer before the shift begins.

### 4. FOH/BOH Communication

Improve communication between Front-of-House (FOH) and Back-of-House (BOH) employees.

Planned order workflow:

`Server → Order → Kitchen/Bar → Preparing → Ready → Server`

This workflow will help employees track order progress and reduce unnecessary communication delays.

### 5. Employee Management

Role-based access control will provide different permissions depending on employee responsibilities.

Planned employee roles:
- Server
- Bartender
- Kitchen Employee
- Manager
- Administrator

### 6. Security

Security will be a major consideration throughout development.

Planned security features:
- Secure authentication.
- Password hashing.
- Role-based permissions.
- Encrypted communications.
- Secure API authentication.
- Audit logs.
- Secure data storage.
- Minimal collection of personally identifiable information (PII).
- Data retention policies.
- Secure deletion procedures.
- Secure backups.

Payment processing will use an appropriate payment processor and tokenization or payment references where applicable. The system will avoid storing unnecessary raw credit card information.

Applicable PCI DSS requirements will be investigated before implementing real payment processing.

## Technology Stack

The proposed technologies and resources include:

| Component | Technology |
|---|---|
| Mobile Framework | React Native |
| Backend | API Framework (TBD) |
| Database | Database for sales and inventory records |
| Hosting | Cloud Hosting |
| UI/UX | Design Software |
| Analytics | Analytics and Logging System |
| Authentication | Authentication Method (TBD) |

## Hardware Requirements

- Development computer.
- Wi-Fi connection.
- POS terminal or card reader.
- Smartphones and tablets.
- Optional kitchen printer.
- Optional cash drawer.

## Project Milestones

- [ ] M1: Project Definition
- [ ] M2: Installable Application Prototype
- [ ] M3: Database & Backend
- [ ] M4: Point-of-Sale System
- [ ] M5: Inventory Automation
- [ ] M6: Sales Prediction / Inventory Recommendations
- [ ] M7: FOH/BOH Communication
- [ ] M8: Payment & Security
- [ ] M9: Testing

## Project Schedule

**Project Period:** September 16, 2026 – December 13, 2026

Planned development activities:

1. Requirements and Research
2. Project Planning
3. UI/UX Design
4. System Architecture
5. Database Design
6. Backend/API Development
7. Authentication and User Roles
8. POS Development
9. FOH/BO

---

<!-- all-in-one-documentation-setup -->
## Implementation and documentation

**Automated Inventory and Point-of-Sale System Made Easy**

All-in-One is a mobile point-of-sale (POS) and inventory management prototype for restaurants and bars. It connects employee ordering, kitchen and bar preparation, simulated checkout, inventory tracking, sales reports and inventory purchase recommendations through a shared database.

> Educational local MVP. Payments are simulated (`MOCK_ONLY`). No real funds, card information or customer personal information should be collected. Not production-ready.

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
