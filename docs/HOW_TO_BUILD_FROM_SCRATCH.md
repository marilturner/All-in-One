# All-in-One: Beginner's Step-by-Step Build Guide

**Project:** Automated Inventory and Point-of-Sale System Made Easy  
**GitHub:** [marilturner/All-in-One](https://github.com/marilturner/All-in-One)  
**For:** A solo student developer using Windows, Visual Studio Code and an iPhone (or Android).  
**Project deadline in the proposal:** December 13, 2026.

This guide rewrites the original 31-step tutorial. The goal is a working classroom demonstration, not a production restaurant system. You will use fictional employees and **simulated payments only**. The previous starter package supplies the backend code and mobile examples; this Markdown file is the instructions, not the entire application.

## Start here: Where are you in the project?

| If you have already done this... | What to do next |
|---|---|
| Nothing yet | Start with Step 1. |
| Installed VS Code, Node.js and Git | Go to Step 2. |
| Cloned All-in-One and opened it in VS Code | Go to Step 3, then Step 4. |
| Created your Expo app and opened it on your iPhone | **Try the optional login practice below. Then return to Steps 3–14 to set up the backend. Skip Step 15 if your mobile folder already exists.** |
| Built the visual login form | Set up and test the backend (Steps 5–14), then connect the form in Steps 16–18. |
| Tested the backend login and connected the phone to it | Go to Step 17 and build real demo authentication. |

Do not reinstall working tools, clone your repository again, recreate your existing Expo app or replace files you have already changed. Check off tasks only after you test them.

## What are we building?

| Part | In plain English | Technology |
|---|---|---|
| Frontend | The screens employees see and touch on the phone | React Native + Expo |
| Backend / API | The program that checks passwords, receives orders, calculates totals and controls permissions | Node.js + Express |
| Database | The file that remembers employees, menu items, orders, inventory and sales | SQLite (local demo) |
| GitHub | Your online copy of the project code, documentation and progress | Git + GitHub |

```mermaid
flowchart TD
  A[Employee phone] --> B[Backend API on your PC]
  K[Kitchen or bar phone] --> B
  M[Manager phone] --> B
  B --> D[(SQLite database)]
  B --> P[Simulated checkout]
  P --> D
  D --> R[Reports and inventory forecast]
```

**Your target:** employee logs in → adds menu items → sends order → kitchen marks it preparing and ready → server completes a pretend payment → receipt appears → inventory decreases once → sale appears in reports → forecast recommends inventory.

### Before typing any commands

- **VS Code Explorer** is the panel on the left where files and folders appear. Open it using `Ctrl + Shift + E`.
- **Editor** is the large area where you paste code. Save with `Ctrl + S`.
- **Terminal** is where you type commands. Open it from **Terminal → New Terminal**. Use PowerShell on Windows.
- In command examples, copy only the commands, not the surrounding explanation or terminal prompt. Run one line at a time unless the example is a multi-line PowerShell block.
- `cd mobile` means enter the mobile folder. `cd ..` means go up one folder. `Get-Location` shows your current location. `Get-ChildItem` lists its contents.
- Keep the Expo terminal and backend terminal running separately. Use a third terminal to test the API or run Git commands.
- Do not paste a TypeScript or JavaScript screen into the terminal. Paste it into the named file in the editor.

### How the terminals will be arranged

| Terminal | Folder | What it does |
|---|---|---|
| A: Mobile | `All-in-One/mobile` | Runs `npx expo start --tunnel` |
| B: Backend | `All-in-One/backend` | Runs `npm run dev` |
| C: Commands | `All-in-One` or indicated folder | Runs tests and Git commands |

You do not need to start all three right now. Open them as you reach the appropriate step. Use the plus icon in VS Code's terminal panel to open another terminal. To stop a running server, click its own terminal and press `Ctrl + C`.

---

# Phase A — Prepare your computer and GitHub

## Step 1 — Install and check your software

**Where:** Windows PC, iPhone, and VS Code terminal.

1. Install [Visual Studio Code](https://code.visualstudio.com/), [Node.js LTS](https://nodejs.org/) and [Git](https://git-scm.com/) on your PC if you have not already done so.
2. Install [Expo Go](https://expo.dev/go) on your phone. Postman (API testing) and Figma (screen design) are optional.
3. Open VS Code. Select **Terminal → New Terminal**.
4. Run these commands one at a time:

```powershell
node --version
npm --version
git --version
```

**You are done when:** each command prints a version number. If a command is not recognized, restart VS Code after installing the tool.

**GitHub:** Create an issue called `M1: Set up development environment`. Note which tools you installed and tested.

## Step 2 — Open your existing All-in-One repository

**If you already have an All-in-One folder:** open VS Code → **File → Open Folder** → select your existing `All-in-One` folder. Skip the clone command.

**If you have never downloaded the repository:** open a terminal in the parent directory where you want to store the project. Run:

```powershell
git clone https://github.com/marilturner/All-in-One.git
cd All-in-One
code .
```

If `code .` is not recognized, open the folder from the File menu instead.

In a terminal inside `All-in-One`, check:

```powershell
git status
git branch --show-current
```

**You are done when:** Git shows your repository and branch (normally `main`). Keep your README, license and existing user story materials. Do not run `git init` again inside this clone.

## Step 3 — Create a task list on GitHub

1. Open your [GitHub repository](https://github.com/marilturner/All-in-One) in a browser.
2. Click **Issues → New issue**. If Issues is disabled, enable it in repository settings if you have permission.
3. Create one issue for each milestone below. Paste the relevant tasks into each issue as checkboxes.

| Milestone | Issue title / work to track |
|---|---|
| M1 | Requirements, project plan, user stories and designs |
| M2 | Create Expo app, test phone, build login interface |
| M3 | Database, backend, employee login and roles |
| M4 | Menu, cart, order creation and POS |
| M5 | Inventory automation and stock adjustments |
| M6 | Sales reports and inventory forecasting |
| M7 | Kitchen/bar communication and order status |
| M8 | Mock payments, receipts and security review |
| M9 | Testing, bug fixes, documentation and presentation |

Example issue body (copy and edit):

```markdown
## Tasks
- [ ] Create the login screen
- [ ] Test it on an iPhone
- [ ] Commit the code to GitHub
- [ ] Add a screenshot and test result
```

Optional: create a GitHub Project board with Backlog, Doing, Testing and Done columns. Add labels such as `mobile`, `backend`, `database`, `inventory`, `security`, `documentation`, `testing` and `bug`.

**You are done when:** you can see your planned tasks on GitHub. Leave untested features unchecked.

## Step 4 — Organize your files and copy the backend starter

**Where:** Windows File Explorer and VS Code Explorer, inside the existing All-in-One repository.

1. Locate the previously supplied `All-in-One-Hands-On-Guide-and-Starter.zip`. Extract it using Windows **Extract All**.
2. Open the extracted `All-in-One-Hands-On` folder. It contains `backend`, `docs`, `examples` and `START_HERE.md`.
3. Copy the `backend` folder into your existing `All-in-One` folder. If a backend already exists, compare its files first and preserve your work.
4. In VS Code, right-click the main project folder → **New Folder** → name it `docs` if it does not exist. Copy this guide into `docs/`. You may name it `HOW_TO_BUILD_FROM_SCRATCH.md` to replace the old guide, or keep both versions.
5. Open or create the `.gitignore` file at the project root. Append the following rules; keep any existing rules.

```gitignore
mobile/.env
mobile/.env.*
!mobile/.env.example
mobile/node_modules/
mobile/.expo/
backend/.env
backend/data/
backend/node_modules/
*.db
*.db-shm
*.db-wal
```

**Your folders should look approximately like this:**

```text
All-in-One/
├── README.md                    (keep existing)
├── LICENSE                      (keep existing)
├── User Story Documents         (keep existing)
├── .gitignore
├── mobile/                      (your existing Expo app, if created)
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── .gitignore
│   └── src/
│       ├── server.js
│       ├── db.js
│       ├── schema.sql
│       ├── seed.js
│       ├── forecast.js
│       └── forecast.test.js
└── docs/
    ├── HOW_TO_BUILD_FROM_SCRATCH.md
    ├── REQUIREMENTS.md          (create later)
    ├── ARCHITECTURE.md          (create later)
    ├── SECURITY.md              (create later)
    ├── TEST_PLAN.md             (create later)
    ├── screenshots/             (create later)
    └── designs/                 (create later)
```

`backend/data/` will be used for the local database. Do not upload that folder. Keep the extracted `examples/` folder handy; you will use its files later. Do not upload the ZIP as a replacement for the actual source code.

**GitHub:** From the main `All-in-One` folder, you can commit the starter files and documentation now, or wait until after testing the backend. To commit them now:

```powershell
git add .gitignore docs backend
git status
git diff --cached --stat
git commit -m "docs: add build guide and backend starter"
git push origin main
```

If your branch is not `main`, use its actual name. Before committing, make sure no `.env`, database or secret files are staged. See Step 29 for more Git instructions.

---

# Phase B — Set up and test the backend

The backend is what makes the POS remember orders and employees. The starter package already provides its source files. You need to install its packages, configure it and verify that it works. You are not expected to retype `server.js` from scratch.

**Important:** the starter uses demo accounts, local HTTP and simulated checkout. Do not deploy it to the public internet or use real employee/customer information.

## Step 5 — Install the backend packages

1. In VS Code, select **Terminal → New Terminal**.
2. If the terminal is in the `All-in-One` folder, run `cd backend`. If you are elsewhere, navigate to the project first.
3. Check your location and that `package.json` is present:

```powershell
Get-Location
Get-ChildItem
```

4. Run:

```powershell
npm install
```

The supplied `package.json` already lists `express`, `cors`, `dotenv`, `better-sqlite3`, `bcryptjs`, `jsonwebtoken` and `zod`. The install command downloads them.

| Package | What it does |
|---|---|
| express | Creates the API that the phone talks to |
| better-sqlite3 | Reads and writes the database |
| bcryptjs | Hashes passwords |
| jsonwebtoken | Creates and verifies login tokens |
| zod | Checks incoming data |
| dotenv | Loads local settings from `.env` |
| cors | Controls cross-origin requests; demo settings need restricting before deployment |

**You are done when:** installation completes and `node_modules` and `package-lock.json` appear. If SQLite installation fails, read the error and verify supported Node LTS and native build requirements.

**GitHub:** commit `backend/package.json` and `backend/package-lock.json`. Never commit `node_modules`.

## Step 6 — Create the backend settings file

**Where:** terminal inside `All-in-One/backend`.

1. Run this only if you do not already have a `.env` file:

```powershell
Copy-Item .env.example .env
```

2. Generate a random server secret:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

3. In VS Code Explorer, expand `backend` and open `.env`.
4. Make sure the file contains these three settings. Replace the two placeholders with your own values:

```dotenv
PORT=4000
JWT_SECRET=REPLACE_WITH_THE_RANDOM_STRING_YOU_GENERATED
DEMO_PASSWORD=REPLACE_WITH_YOUR_OWN_TEST_PASSWORD
```

Use the generated string for `JWT_SECRET` and create a unique demo password of at least 12 characters. Do not use a real personal password. Do not leave the placeholder text in the file.

5. Press `Ctrl + S`.

**What is this for?** The secret allows the server to sign login tokens. The demo password will be used when creating the fictional employees.

**You are done when:** `.env` contains your local settings, and `git check-ignore backend/.env` from the repository root shows that it is ignored. If it is already tracked, fix that and rotate any exposed secrets before pushing.

**GitHub:** only commit `.env.example` (with placeholders), never `.env` or actual secret values.

## Step 7 — Create the local database and demo users

**Where:** backend terminal.

Run:

```powershell
npm run seed
```

This runs the existing seed code and creates `backend/data/demo.db` with sample products, stock and fictional employees.

| Email | Role | What they do |
|---|---|---|
| `server@demo.local` | Server | Create orders and complete mock checkout |
| `kitchen@demo.local` | Kitchen | Prepare food orders |
| `bartender@demo.local` | Bartender | Prepare drink orders |
| `manager@demo.local` | Manager | Manage stock and see reports and forecasts |

Each uses the demo password you set in Step 6 at the time the account is created. Re-running the seed does not reset existing records or passwords. Do not use these accounts in production. Administrator management is not provided in the starter.

The database stores these types of records:

| Table | Information stored |
|---|---|
| `users` | Employee email, password hash, role |
| `products` | Menu names, prices in cents, kitchen/bar station |
| `stock_items` | Inventory amounts, units, reorder levels |
| `recipes` | Ingredients needed to make each product |
| `orders`, `order_items` | Orders, statuses, items, quantities and captured prices |
| `payments` | Mock payment records only |
| `stock_movements` | Inventory changes and reasons |
| `audit_logs` | Who performed sensitive actions |

Example: one Burger uses one bun and one patty. One Beer uses one beer bottle.

**You are done when:** the seed command succeeds and `demo.db` appears in the `backend/data` folder. Preserve existing local data unless you deliberately want to reset your classroom demo.

**GitHub:** save `schema.sql`, `seed.js` and `db.js`; exclude the actual database.

## Step 8 — Start the backend and check that it works

**Terminal B (backend):**

```powershell
npm run dev
```

Leave this terminal running. In VS Code, open **another terminal** (Terminal C). In Terminal C run:

```powershell
Invoke-RestMethod http://localhost:4000/health
```

**Expected:** `status` is `ok` and `mode` is `LOCAL_DEMO_MOCK_PAYMENT`.

You can also enter `http://localhost:4000/health` in your PC's browser to see the response.

If it fails, look at Terminal B for errors. Check the `.env` file and the port. If you use a different port, update every API URL in this guide and your mobile settings accordingly.

**GitHub:** optionally save a screenshot of the successful health response in `docs/screenshots/`. Do not capture tokens or passwords.

## Step 9 — Test employee authentication before using the phone

**Where:** Terminal C. Keep Terminal B running. Use this same Terminal C for Steps 9–14; the variables need to remain available.

1. Copy the whole block below into PowerShell. When asked, type the local demo password from Step 6. The secure prompt keeps the password out of the command history; the temporary variable is still sensitive.
2. Press Enter if necessary to execute the last line.

```powershell
$demoPassword = Read-Host 'Enter your local demo password' -AsSecureString
$demoPlain = [System.Net.NetworkCredential]::new('', $demoPassword).Password
$base = 'http://localhost:4000'

function Login-Demo($email) {
    $body = @{ email = $email; password = $demoPlain } | ConvertTo-Json
    Invoke-RestMethod -Uri "$base/auth/login" -Method Post -ContentType 'application/json' -Body $body
}

$serverLogin = Login-Demo 'server@demo.local'
$serverHeaders = @{ Authorization = "Bearer $($serverLogin.token)" }
$serverLogin.user
```

**Expected:** the returned user has the `server` role. Do not print `$serverLogin` in full because it contains a token.

3. Check that a wrong password is rejected:

```powershell
$wrong = @{ email = 'server@demo.local'; password = 'wrong-password-for-test' } | ConvertTo-Json
Invoke-RestMethod -Uri "$base/auth/login" -Method Post -ContentType 'application/json' -Body $wrong
```

Expected: HTTP `401 Unauthorized` (PowerShell may display a red error; this is a successful negative test).

4. Check that a server cannot view manager-only inventory:

```powershell
Invoke-RestMethod -Uri "$base/inventory" -Headers $serverHeaders
```

Expected: HTTP `403 Forbidden`. This proves the backend checks employee permissions.

**GitHub:** document these three test results without recording tokens or passwords.

## Step 10 — Test the menu and create a customer order

**Where:** same Terminal C. Run:

```powershell
$products = Invoke-RestMethod -Uri "$base/products" -Headers $serverHeaders
$products | Format-Table
```

You should see Burger, Beer and Soda. The prices are stored in cents. For example, `1299` represents $12.99.

Next, create an order for two burgers. The code finds the real product ID, so you do not have to guess it.

```powershell
$burger = $products | Where-Object name -eq 'Burger'
$orderBody = @{ items = @(@{ productId = [int]$burger.id; qty = 2 }) } | ConvertTo-Json -Depth 5
$newOrder = Invoke-RestMethod -Uri "$base/orders" -Method Post -Headers $serverHeaders -ContentType 'application/json' -Body $orderBody
$orderId = $newOrder.id
$newOrder
```

**Expected:** an order ID, status `submitted` and a total of `2598` cents ($25.98) for two $12.99 burgers. Tax and discounts are not implemented in the starter.

**Why this matters:** the backend calculates the total using saved prices, instead of trusting prices sent by the mobile app.

## Step 11 — Test communication with the kitchen

1. Still in Terminal C, log in as a kitchen employee:

```powershell
$kitchenLogin = Login-Demo 'kitchen@demo.local'
$kitchenHeaders = @{ Authorization = "Bearer $($kitchenLogin.token)" }
```

2. Tell the backend the kitchen has started preparing the order:

```powershell
Invoke-RestMethod -Uri "$base/orders/$orderId/status" -Method Patch -Headers $kitchenHeaders -ContentType 'application/json' -Body '{"status":"preparing"}'
```

3. Tell it the order is ready:

```powershell
Invoke-RestMethod -Uri "$base/orders/$orderId/status" -Method Patch -Headers $kitchenHeaders -ContentType 'application/json' -Body '{"status":"ready"}'
```

**Expected:** the order moves from `submitted` to `preparing` to `ready`. On a separate test order, attempting to skip from submitted to ready should return 409. A server attempting a kitchen status change should receive 403.

For this classroom version, create orders for one station at a time (food OR drinks). The starter changes the status of the entire order, not individual items. Separate kitchen/bar tickets are a future improvement.

## Step 12 — Complete a pretend payment and get a receipt

With the order marked `ready`, run:

```powershell
$paid = Invoke-RestMethod -Uri "$base/orders/$orderId/complete" -Method Post -Headers $serverHeaders
$paid
$receipt = Invoke-RestMethod -Uri "$base/orders/$orderId/receipt" -Headers $serverHeaders
$receipt
```

**Expected:** the order becomes `paid`; payment is `MOCK_ONLY`, and the receipt is labeled `DEMO / NO REAL PAYMENT`. The backend deducts inventory and records the sale in one database transaction.

**Important test:** repeat the checkout request once:

```powershell
Invoke-RestMethod -Uri "$base/orders/$orderId/complete" -Method Post -Headers $serverHeaders
```

Expected: `409 Conflict`, with no second payment record or stock deduction. Do not enter a real card number anywhere.

## Step 13 — Verify inventory, reports and forecasting

1. Log in as a manager:

```powershell
$managerLogin = Login-Demo 'manager@demo.local'
$managerHeaders = @{ Authorization = "Bearer $($managerLogin.token)" }
```

2. Check inventory:

```powershell
Invoke-RestMethod -Uri "$base/inventory" -Headers $managerHeaders
```

3. Check sales:

```powershell
Invoke-RestMethod -Uri "$base/reports/sales" -Headers $managerHeaders
```

4. Check the forecast:

```powershell
Invoke-RestMethod -Uri "$base/forecasts/inventory?coverDays=3" -Headers $managerHeaders
```

**Expected with fresh demo data:**

| Item | Before two-burger sale | After sale |
|---|---:|---:|
| Buns | 25 | 23 |
| Patties | 25 | 23 |
| Sale total | $0.00 | $25.98 |

If you have previous transactions, compare against your actual starting stock instead. The duplicate checkout must not subtract anything else.

**How the forecast works (not AI):**

```text
Average daily usage = stock used over the last 7 days / 7
Target stock = round UP (average daily usage × cover days + safety units)
Recommended purchase = max(0, target stock - stock on hand)
```

The starter uses the reorder level as safety units. For a real restaurant, consider actual delivery times, weather and seasonal patterns later, once you have suitable data.

## Step 14 — Test receiving inventory and recording waste

**Where:** Terminal C using your manager login.

```powershell
$stock = Invoke-RestMethod -Uri "$base/inventory" -Headers $managerHeaders
$beerStock = $stock | Where-Object name -eq 'Beer Bottles'
$body = @{ stockItemId = [int]$beerStock.id; delta = 5; reason = 'received' } | ConvertTo-Json
Invoke-RestMethod -Uri "$base/inventory/adjustments" -Method Post -Headers $managerHeaders -ContentType 'application/json' -Body $body
```

**Expected:** five bottles are added (20 → 25 on untouched sample stock).

For waste, use a negative amount and `waste` as the reason:

```powershell
$body = @{ stockItemId = [int]$beerStock.id; delta = -2; reason = 'waste' } | ConvertTo-Json
Invoke-RestMethod -Uri "$base/inventory/adjustments" -Method Post -Headers $managerHeaders -ContentType 'application/json' -Body $body
```

**Expected:** two bottles are removed. The backend rejects adjustments that would make stock negative and records who made the change. Clear the temporary password variables and close the test terminal when finished:

```powershell
Remove-Variable demoPassword, demoPlain -ErrorAction SilentlyContinue
```

**Phase B checkpoint:** before you move on, make sure you have verified backend health, employee login, denied permissions, order creation, kitchen status, mock checkout, inventory and reports. Commit your tested backend source and record actual results in `docs/TEST_RESULTS.md` (see Step 26).

---

# Phase C — Build the screens on your iPhone

## Step 15 — Create the mobile app (skip if it already exists)

If Expo is already running and opening the project on your phone, **do not create a new mobile folder**. Go to Step 16. If you want to practice the login design before setting up your backend, see the optional exercise directly below Step 15.

Otherwise, open a terminal in the main `All-in-One` folder and run:

```powershell
npx create-expo-app@latest mobile
cd mobile
npx expo start --tunnel
```

Follow Expo's installer prompts. Scan the displayed QR code with the iPhone Camera app and open Expo Go. Keep the terminal running. If prompted to install the tunnel dependency, follow the prompt.

**You are done when:** the starter app opens on the phone. On Windows you can use a physical iPhone, a physical Android device or an Android emulator; a local iOS Simulator requires a Mac.

**GitHub:** save the initialized `mobile` folder, excluding dependencies and local settings. Commit message: `chore: initialize Expo mobile app`.

### Optional practice — Make a simple login form before connecting the backend

This is just a visual exercise. It does not check real employee credentials. Skip it if you have already made your login screen.

1. In VS Code Explorer, open `mobile` and look for the file that displays the current welcome page. Common locations: `src/app/index.tsx`, `src/app/(tabs)/index.tsx`, `app/index.tsx`, or `app/(tabs)/index.tsx`.
2. Open the correct home screen. If you are unsure, use `Ctrl + P` and search `index.tsx`. Look for the text currently displayed on the phone. Do not delete `_layout.tsx` or replace existing important work without saving it first.
3. Select the starter screen code in the editor using `Ctrl + A` and paste this simple practice screen:

```tsx
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);

  function checkForm() {
    if (!email.trim() || !password) {
      Alert.alert('Error', 'Enter your email and password.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Error', 'Enter a valid email address.');
      return;
    }
    Alert.alert('Form works', 'Practice only. No employee was authenticated.');
  }

  return (
    <View style={styles.page}>
      <Text style={styles.title}>All-in-One</Text>
      <Text style={styles.subtitle}>POS & Inventory Management</Text>
      <View style={styles.card}>
        <Text style={styles.heading}>Employee Login</Text>
        <Text>Email</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail}
          placeholder="Enter your email" keyboardType="email-address"
          autoCapitalize="none" autoCorrect={false} />
        <Text>Password</Text>
        <TextInput style={styles.input} value={password} onChangeText={setPassword}
          placeholder="Enter your password" secureTextEntry={!show}
          autoCapitalize="none" autoCorrect={false} />
        <Pressable onPress={() => setShow(!show)}>
          <Text style={styles.link}>{show ? 'Hide' : 'Show'} Password</Text>
        </Pressable>
        <Pressable style={styles.button} onPress={checkForm}>
          <Text style={styles.buttonText}>Sign In</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#0F2034' },
  title: { fontSize: 34, fontWeight: 'bold', color: 'white', textAlign: 'center' },
  subtitle: { color: '#A6BECC', textAlign: 'center', marginBottom: 24 },
  card: { backgroundColor: 'white', padding: 20, borderRadius: 16 },
  heading: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#CCCCCC', borderRadius: 8, padding: 12, marginTop: 6, marginBottom: 16 },
  link: { color: '#0E927D', marginBottom: 16, textAlign: 'right' },
  button: { padding: 14, backgroundColor: '#0E927D', borderRadius: 8, alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: 'bold' },
});
```

4. Save (`Ctrl + S`). Look at the iPhone; if it does not refresh, press `r` in the running Expo terminal.
5. Test with an empty form, then fictional values such as `server@example.com` and a made-up password. Test Show/Hide Password.

**You are done when:** the form displays and validates input. This is not authentication. Continue with the backend steps before making the Sign In button open a real employee dashboard.

**GitHub:** commit your visual screen as `feat: create employee login interface`. Mark backend authentication as unfinished.

## Step 16 — Connect the phone to the backend

**Expo opening on your phone is not the same thing as your phone connecting to the backend.** Expo sends the mobile app code. Your API is a separate program on port 4000.

1. Make sure the backend from Step 8 is running in Terminal B. Check `/health` on the PC first.
2. Connect the PC and phone to the same trusted private Wi-Fi network.
3. In another PowerShell terminal run:

```powershell
ipconfig
```

4. Under the Wi-Fi adapter, find your IPv4 Address (example: `192.168.1.50`). Use your actual address, not the example.
5. In VS Code Explorer, right-click `mobile` → **New File** → name it `.env` if it does not already exist.
6. Add this line and replace the example address:

```dotenv
EXPO_PUBLIC_API_URL=http://192.168.1.50:4000
```

Do not include passwords or JWT secrets in `EXPO_PUBLIC_` settings. Save. A phone's `localhost` refers to the phone itself, not the PC.

7. Before editing any mobile screen, open Safari on your iPhone and visit `http://YOUR_PC_IP:4000/health` using the actual PC IP address. You should see the same health JSON as on your PC.
8. If the phone cannot load it, check Wi-Fi, Windows Firewall and iPhone **Settings → Privacy & Security → Local Network** for Expo Go if listed. Allow only a necessary local development firewall exception on a trusted private network. Do not expose this demo API publicly. Expo's tunnel only connects to Expo, not automatically to your backend.
9. Test connectivity from inside the actual app. Open the extracted starter package's `examples/mobile-connectivity-screen.tsx`. Copy its code into a NEW file named `connection-test.tsx` in your existing route directory (`mobile/src/app/` or `mobile/app/`). This avoids overwriting your login screen.
10. To temporarily reach the test route, add a link to the current home screen inside its returned JSX (if using Expo Router): import `Link` from `expo-router`, then add `<Link href="/connection-test">Test backend connection</Link>` inside a View. Save. Remove the temporary link later.
11. Restart the Expo server so the environment change takes effect. In Terminal A press `Ctrl + C`, then run:

```powershell
npx expo start --tunnel --clear
```

12. Scan the new code if necessary, then tap **Test backend connection**.

**You are done when:** the phone screen displays `Backend connected: ok`. If your project has different navigation, reach the test route using that navigation instead of replacing your working login.

**GitHub:** commit the test screen if useful and an `.env.example` with a placeholder URL. Never commit `mobile/.env` or local secrets.

## Step 17 — Connect the login screen to the employee database

**Goal:** replace the practice form's success alert with a genuine login request to your demo backend.

1. In the extracted starter ZIP, open `examples/mobile-api-client.ts`.
2. In the mobile project, create `src/lib` if needed (use the appropriate directory consistently). Copy the example file into `mobile/src/lib/api.ts`.
3. Create `login.tsx` inside the existing app route folder (`mobile/src/app/` or `mobile/app/`), or reuse the practice login screen if you made it. Do not make two conflicting home routes.
4. The screen should have an email field, password field (hidden by default), Sign In button, loading status and readable error message.
5. Your form's login handler must use the helper from `api.ts`, which sends `POST /auth/login` with the email and password.

The core request looks like this (a fragment, not a whole screen):

```tsx
const result = await demoApi.login(email.trim(), password);
// result.user.role is the employee role.
// result.token is the session token; do not print it.
```

6. Store the returned user and token in a shared React session context as described in Step 18. Clear the password from the form after successful login. Do not put tokens in route parameters, logs or GitHub.
7. Use loading state to disable the Sign In button during a request. Use `try/catch` to display a friendly error when the request fails. Use `finally` to clear loading state.
8. Navigate to the dashboard only after the backend confirms login. A visual success message alone is not enough.

**Test on the phone:** enter `server@demo.local` and your local seed password. It should authenticate. A wrong password should not. The manager account should also authenticate with its own role. Complete the session provider and navigation in Step 18 before expecting a dashboard to open.

**GitHub:** commit the login screen, API helper and session code after testing. Keep credentials private.

## Step 18 — Build navigation and employee dashboards

With Expo Router, each screen is a file. Use one existing route directory (the example below uses `src/app`). Preserve your existing `_layout.tsx` and integrate the session provider rather than replacing unrelated settings blindly.

```text
mobile/src/
├── lib/api.ts
├── context/SessionContext.tsx     (create this)
└── app/
    ├── _layout.tsx              (wrap navigation in session provider)
    ├── index.tsx                (login or redirect)
    ├── login.tsx
    ├── dashboard.tsx
    ├── menu.tsx
    ├── order.tsx
    ├── kitchen.tsx
    ├── inventory.tsx
    ├── reports.tsx
    └── forecast.tsx
```

1. Create `SessionContext.tsx` to store the signed-in user, token, sign-in method and sign-out method. Keep the token in memory for this local demo, so a restart requires a new login.
2. Wrap the navigation in the session provider in `_layout.tsx`.
3. Configure the initial route to show login when there is no session. Do not create a second index route if an existing `(tabs)/index.tsx` already handles `/`.
4. On successful login, navigate to `dashboard.tsx`. If a protected screen is opened without a session, redirect to login.
5. Use `Pressable` buttons or Expo Router `Link` components to connect the screens. Show only options relevant to the logged-in employee.
6. Add a Sign Out button that clears the session and returns to login.

| Role | Buttons to show first |
|---|---|
| Server | Menu, Current Order, Receipt |
| Kitchen | Kitchen Orders |
| Bartender | Bar Orders |
| Manager | Inventory, Reports, Forecast, plus demo order controls |
| Administrator | Future feature; not supplied by the starter |

Hiding buttons is not security by itself. The backend must enforce role permissions. The starter has broad role checks, not all production restaurant permissions. For production, implement stronger authentication and secure token storage.

**You are done when:** correct login reaches the dashboard, different roles see different buttons, sign-out clears the session, and a server cannot access manager-only API data.

## Step 19 — Create the menu screen

**File:** `menu.tsx` in your app routes folder.

1. Read the token from the shared session.
2. Load products from the backend using `demoApi.products(token)`.
3. Display the products using a `FlatList` or `ScrollView`.
4. For each product, show its name, price, station and an Add button.
5. Convert cents to dollars: `(price_cents / 100).toFixed(2)`.
6. Keep the cart in shared React state (or a cart context) so the order screen can access it. Use records like `{ productId: 2, qty: 1 }`; use actual IDs returned by the API.
7. Add `+` and `-` buttons. Do not allow negative quantities.
8. Add a Review Order button to open `order.tsx`. Show a local estimated total; the backend's actual total is authoritative.

**Test:** add two burgers, remove one, and verify the quantity and estimated total. Show an error if the menu cannot load.

**GitHub:** save `menu.tsx` and cart state code. Commit: `feat(pos): create menu and cart`.

## Step 20 — Create the order screen

**File:** `order.tsx`.

1. Read the cart. Display product names, quantities and estimated subtotal.
2. Add a **Send Order** button. Use the API helper to send the actual cart:

```tsx
const result = await demoApi.createOrder(token, cart);
```

The cart must contain `{ productId, qty }` entries. Do not send your own selling prices.

3. Save the returned order ID, status and `total_cents` in state.
4. Clear the cart only after the backend confirms success.
5. Display the order number, confirmed total and status. Provide a way to refresh or track status.
6. Disable Send Order while the request is pending and display errors. Server-side idempotency for order creation is a later production requirement.

**Test:** send two burgers and confirm a submitted order is saved. Restart the app, sign in again and retrieve the order. Invalid product IDs must be rejected. The order should not disappear from the database.

**GitHub:** save `order.tsx` and record the successful order test.

## Step 21 — Create the kitchen/bar order screen

**File:** `kitchen.tsx`.

1. Use the employee role to decide which queue to display. A kitchen employee uses `station=kitchen`; a bartender uses `station=bar`.
2. Load `GET /orders?station=kitchen` (or `bar`) and include submitted and preparing orders so that orders do not disappear when preparation begins.
3. Extend `api.ts` if needed: its original `orders(token)` helper lists all orders; add station/status query support and a helper for `GET /orders/:id` to retrieve line items. Use the same authenticated request function.
4. Display order number, product names, quantities and creation time from the order details.
5. Add a **Start Preparing** button for submitted orders and **Mark Ready** for preparing orders. Use:

```tsx
await demoApi.updateStatus(token, orderId, 'preparing');
// Later, when preparation is complete:
await demoApi.updateStatus(token, orderId, 'ready');
```

6. Refresh the queue after a status update. Add manual refresh and polling every 3–5 seconds while the screen is active. Clear the timer when you leave the screen.
7. On the server's order screen, refresh the corresponding order status too.

**Test:** create a burger order as the server. Sign in as the kitchen employee (or use a second session), mark it preparing then ready. Check that the server sees the changes.

**Limitation:** the demo uses a single status per order. Test single-station orders only; separate tickets for food and drinks are future work.

**GitHub:** save kitchen screen code, API changes and screenshots of submitted, preparing and ready states.

## Step 22 — Create the checkout and receipt screen

**File:** use the ready-order screen or create a `receipt.tsx` route.

1. Display a **Complete Demo Sale** button only for a ready order and an authorized user.
2. Call:

```tsx
await demoApi.completeMockSale(token, orderId);
const receipt = await demoApi.receipt(token, orderId);
```

3. Display order ID, products, quantities, prices, total and `DEMO — NO REAL PAYMENT` prominently.
4. Disable the checkout button after success and while processing. If you receive a 409, verify the order state; if already paid, show the existing receipt rather than completing again.
5. Verify inventory and sales using the manager account.

**Test:** checkout produces a receipt, deducts stock once and adds a sale once. Repeat the completion request to verify the backend rejects it.

**GitHub:** save checkout and receipt code, screenshot the demo receipt and document the repeat-checkout test.

Do not collect card numbers, CVVs, magnetic-stripe data or real payments. A payment processor sandbox, card reader, webhooks and PCI review are separate future tasks.

## Step 23 — Create the manager's inventory screen

**File:** `inventory.tsx`.

1. Use the manager session token and call `demoApi.inventory(token)`.
2. Display stock name, quantity, unit, reorder level and whether stock is low.
3. Add a **Receive Stock** form with an item and positive amount.
4. Add a **Record Waste** form with an item and negative amount.
5. Add a **Manual Adjustment** form for the manager.
6. Extend the API helper to send `POST /inventory/adjustments` with `{ stockItemId, delta, reason }`, as you tested in Step 14. Validate input and confirm before submitting changes.
7. Reload the list after a successful adjustment and show errors if the request fails.

**Test:** receive five bottles, waste two, reject an adjustment that makes stock negative, and confirm server-role access is denied. A stock movement history screen is future work; the starter stores history but does not provide a history endpoint.

**GitHub:** save inventory screen and adjustment helper, with before/after screenshots.

## Step 24 — Create sales reports and forecasting screens

**Files:** `reports.tsx` and `forecast.tsx`.

### Reports screen

1. Read the manager token and call `demoApi.report(token)` (`GET /reports/sales`).
2. Display completed orders, total sales in dollars, product names and quantities sold. Use the actual fields returned by your API.
3. Add a Refresh button. Confirm unpaid orders are not included.

### Forecast screen

1. Call `GET /forecasts/inventory?coverDays=3` (add the query parameter to `demoApi.forecast` if needed).
2. Display the stock item, usage over the last 7 days, current stock, target stock and recommended purchase amount.
3. Add a note: **Simple historical average; results are estimates.**
4. Compare the results with the formula from Step 13 and the automated tests in Step 25.

**Test:** one completed sale appears exactly once and forecasts never recommend negative purchases. Add charts or low-stock summary cards only after the calculations work.

**GitHub:** save both screens and a screenshot of each. Do not describe the forecast as machine learning or claim weather analysis is implemented.

---

# Phase D — Test your project

## Step 25 — Run the forecast tests

Open a new terminal inside `All-in-One/backend` and run:

```powershell
npm test
```

**Expected:** the two supplied forecast tests pass. They check rounding and that recommended purchases are not negative. Record the actual result. Add automated tests for login, permissions, order transitions, duplicate checkout, insufficient inventory, receipts and reports as time permits.

**GitHub:** commit test files and test results. Do not claim tests you haven't run.

## Step 26 — Test the complete system

Use fresh fictional data if possible, or record the actual starting counts. Test the following from the API and/or mobile screens. For two employees, use separate sessions or log out and back in.

| Test | What to do | What should happen |
|---|---|---|
| T1 | Log in with correct server credentials | Server session opens |
| T2 | Log in with a wrong password | 401; no login |
| T3 | Order one Burger | Order saved as submitted |
| T4 | Kitchen starts and finishes order | Preparing then ready |
| T5 | Complete mock checkout | Paid; demo receipt |
| T6 | Check ingredients | One bun and one patty removed |
| T7 | Repeat same checkout | 409; no extra deduction |
| T8 | Check report | Sale included exactly once |
| T9 | Check forecast | Nonnegative, reproducible recommendation |
| T10 | Request inventory as server | 403; denied |
| T11 | Remove more stock than exists | 409; stock unchanged |
| T12 | Restart backend and mobile app | Saved order remains after signing in |

**GitHub:** create `docs/TEST_RESULTS.md`. For each test record date, tester, device, commit/version, steps, expected result, actual result and Pass/Fail. Here is a blank example:

```markdown
## T1 — Employee login
- Date:
- Device:
- Commit/version:
- Steps: Enter valid demo employee credentials and press Sign In.
- Expected: Employee reaches the correct dashboard.
- Actual:
- Result: Not tested yet
- Screenshot (optional):
```

Do not mark a test as passed until you observe it. Record problems in GitHub Issues and retest after a fix.

## Step 27 — Review security before sharing the project

- [ ] `.env`, `node_modules`, SQLite data, tokens and credentials are not tracked by Git.
- [ ] The mobile app contains no JWT secret or private payment keys.
- [ ] Passwords are hashed by the backend.
- [ ] The backend rejects unauthorized employee roles.
- [ ] Invalid orders and stock amounts are rejected.
- [ ] Duplicate checkout does not deduct stock twice.
- [ ] Demo receipts are labeled as simulated payments.
- [ ] No actual credit card details, employee personal data or real customer data are stored.

The current backend is local-only. It uses HTTP and permissive development CORS. Before real deployment, require HTTPS, restricted CORS, rate limits, secure token storage, audit and logging policies, safe backups, data retention/deletion policies, removal of demo accounts, properly verified processor payments, and a relevant PCI DSS review. Do not expose this backend publicly as-is.

**GitHub:** create `docs/SECURITY.md` with completed checks, remaining security work and limitations.

## Step 28 — Rehearse the final presentation

Use two devices/sessions if available, or switch accounts on one device. Follow the original proposal's ten demonstration steps:

1. Server logs in.
2. Server creates a customer order.
3. POS displays the order and total.
4. Kitchen receives the order.
5. Kitchen marks it preparing and ready.
6. Server completes a mock payment.
7. Demo receipt appears.
8. Manager shows automatic inventory deduction.
9. Manager shows completed sales in the report.
10. Manager shows an inventory recommendation from historical sales.

Say at the beginning: **This is a classroom MVP using simulated payments. No real payment is processed.**

Rehearse before the presentation. Save actual screenshots as a fallback if Wi-Fi fails. Record which commit or version the screenshots represent.

---

# Phase E — Save and document your work on GitHub

## Step 29 — Commit after each working feature

You do not need to wait until the whole app is finished. Use Git after every feature you verify.

1. Open another terminal. Navigate to the main `All-in-One` folder. Use `Get-Location` to confirm.
2. Run:

```powershell
git status
git branch --show-current
```

3. Stage only the files related to your work. For example, to save the login interface and documentation:

```powershell
git add mobile docs .gitignore
git status
git diff --cached --stat
```

For backend work, stage `backend` instead (or the specific changed files). Inspect the staged filenames. If anything private was staged, stop and unstage it using `git restore --staged PATH_TO_FILE` before committing; update `.gitignore` as needed.

4. Commit with a message describing what you actually changed:

```powershell
git commit -m "feat: create employee login screen"
```

5. Push to GitHub (use your branch name if different):

```powershell
git push origin main
```

6. Open the repository in your browser and refresh. Check that the new commit and files appear. If authentication is required, follow the GitHub sign-in prompts. If push is rejected, read the error rather than forcing a push or overwriting remote history.

**Other example commit messages:**

```text
chore: initialize Expo app
feat(api): implement employee login and role checks
feat(pos): create orders and calculate totals on server
feat(kitchen): update preparation status
feat(inventory): deduct stock once per completed mock sale
feat(reports): add completed sales summary
feat(forecast): calculate seven-day inventory recommendation
test: verify forecasting and permission checks
docs: add demo screenshots and test results
```

Never commit real passwords, local database files, tokens or generated dependencies.

## Step 30 — Update your existing README

1. Open `README.md` in the main repository.
2. Keep your original project overview and planned features.
3. Add or update these sections as you verify work:

| Section | What to include |
|---|---|
| Project purpose | All-in-one POS and inventory for restaurants and bars |
| Current status | Working features versus planned features |
| Technology | React Native, Expo, Express, SQLite local demo |
| Architecture | Diagram showing phone → API → database |
| Setup | Tools needed, install/start instructions, link to this guide |
| API and database | Main routes and database tables |
| Screenshots | Actual login, menu, order, inventory and report screens |
| Testing | How to run tests; observed results |
| Limitations | Mock payments, no taxes/refunds, broad role checks, one order-level status, local-only backend |
| Credits | Proposal and user story documents |

Example progress checklist (change to `[x]` only after verification):

```markdown
## Development Progress
- [ ] Expo app tested on iPhone
- [ ] Employee login interface
- [ ] Backend authentication and role checks
- [ ] POS menu and order submission
- [ ] Kitchen/bar order status
- [ ] Mock checkout and receipt
- [ ] Automatic inventory deduction
- [ ] Sales reports
- [ ] Inventory forecast
- [ ] Final testing and presentation

## How to run the project
See [the step-by-step development guide](docs/HOW_TO_BUILD_FROM_SCRATCH.md).
```

Use the real filename if you saved the revised guide under a different name. Do not claim Android/iOS standalone builds, real payments, real-time communication, forecasting features or tests that you have not verified.

## Step 31 — Finish your project documentation and milestones

Create the following documents gradually in your `docs/` folder. You can use Markdown; the proposal does not require a particular file format.

| File | What to put in it |
|---|---|
| `REQUIREMENTS.md` | Required features and completion status |
| `ARCHITECTURE.md` | System diagram, database tables and API routes |
| `SECURITY.md` | Security checks, limitations and future work |
| `TEST_PLAN.md` | Tests you plan to run |
| `TEST_RESULTS.md` | Actual results, failures and fixes |
| `DEVELOPMENT_LOG.md` | Dates, features built, problems and solutions |
| `USER_GUIDE.md` | How an employee uses the demo |
| `FINAL_REPORT.md` | Goals, design, implementation, tests, challenges, limitations and future enhancements |
| `screenshots/` | Actual screenshots with no private information |
| `designs/` | UI sketches and diagrams |

For each GitHub issue M1–M9, link the relevant source files, screenshots, tests and commit. Close it only when its acceptance criteria have been tested. Keep unfinished items visible rather than calling them complete.

---

# Suggested priority schedule

The proposal deadline is December 13, 2026. The original guide was drafted November 10, 2026. Use the remaining time based on your actual progress; do not restart tasks that are already finished.

| Original guide period | Focus | Proof for GitHub |
|---|---|---|
| Nov 10–16 | Tools, backend, database, login/order API | Schema, API tests, issues |
| Nov 17–23 | Expo, phone connection, login and menu | Mobile code and screenshots |
| Nov 24–30 | Kitchen queue, mock checkout, inventory deduction | Full transaction and stock test |
| Dec 1–7 | Inventory screen, reporting, forecast, security | Report screenshots and tests |
| Dec 8–13 | Fix critical bugs, finish documents, rehearse | Final demo, results and limitations |

If time is short, prioritize working orders and inventory, then kitchen status, reports and forecasting. Leave real payment processing, hardware, and more advanced features as future work.

# Quick API reference

An API route is an address the phone or PowerShell calls to ask the backend to do something. GET reads information, POST creates or performs an action, PATCH changes a record.

| Method | Route | Purpose / demo role |
|---|---|---|
| GET | `/health` | Check connection (local network) |
| POST | `/auth/login` | Authenticate demo employee |
| GET | `/products` | View menu (signed in) |
| POST | `/orders` | Create order (server, bartender, manager) |
| GET | `/orders` | View orders; optional status/station filter (signed in) |
| GET | `/orders/:id` | View order details (signed in) |
| PATCH | `/orders/:id/status` | Change status (kitchen, bartender, manager; manager cancellation) |
| POST | `/orders/:id/complete` | Mock checkout (server, manager) |
| GET | `/orders/:id/receipt` | View demo receipt (signed in) |
| GET | `/inventory` | View stock (manager) |
| POST | `/inventory/adjustments` | Receive, waste, adjust stock (manager) |
| GET | `/reports/sales` | View paid sales (manager) |
| GET | `/forecasts/inventory` | Estimate stock needs (manager) |

The backend reserves an admin role, but the starter does not seed an administrator account or implement an admin management interface. Its order and receipt permissions are simplified for the demo; production needs stronger per-employee and per-station checks.

# Troubleshooting: What to do if something goes wrong

| Problem | First thing to check |
|---|---|
| `node` or `npm` not recognized | Install Node LTS, close and reopen VS Code. |
| `cd backend` or `cd mobile` fails | Run `Get-Location` and `Get-ChildItem`. Navigate to the main project before entering a folder. |
| `npm install` fails | Check you are in the backend folder, read the error, check Node LTS and SQLite native build prerequisites. |
| Backend says JWT secret missing | Check `backend/.env`, random secret and current folder. |
| Seed rejects demo password | Use a unique test password of at least 12 characters. |
| Phone cannot open Expo app | Restart Expo with `npx expo start --tunnel --clear`, scan again and check SDK compatibility. |
| Phone shows old screen | Check the correct route file, save and press `r` in Expo terminal. |
| Expo opens but backend doesn't work | Check `/health` on the PC and phone, LAN address, Wi-Fi, firewall, Expo local network permission and mobile `.env`. Expo tunnel does not automatically connect the API. |
| HTTP 401 | Wrong password, expired or missing token; log in again. |
| HTTP 403 | Wrong employee role for this action. |
| HTTP 409 | Conflict: invalid order status, duplicate checkout or insufficient stock. Inspect the current state. |
| Orders disappear from cart after failed request | Only clear the cart after a successful server response. |
| Inventory is wrong | Check recipe amounts, order items, paid status and recorded stock movements. Test one sale with known starting stock. |
| Git won't push | Check branch, authentication and repository write access. GitHub Desktop is an alternative to command-line Git. |

# Official documentation from the original guide

- [Create an Expo project](https://docs.expo.dev/get-started/create-a-project/)
- [Start developing with Expo](https://docs.expo.dev/get-started/start-developing/)
- [Expo environment variables](https://docs.expo.dev/guides/environment-variables/)
- [Expo Router concepts](https://docs.expo.dev/router/basics/core-concepts/)
- [Express installation](https://expressjs.com/en/starter/installing/)
- [GitHub Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/creating-projects/creating-a-project)
- [GitHub milestones](https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work/creating-and-editing-milestones-for-issues-and-pull-requests)

**Final reminder:** This is an educational local POS and inventory prototype. It is not a production-secure, deployment-ready or PCI-compliant payment system. Finish and document the relevant security work before real-world use.
