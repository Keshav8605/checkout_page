# Orderly - Mini Store Checkout

[![CI](https://github.com/Keshav8605/checkout_page/actions/workflows/ci.yml/badge.svg)](https://github.com/Keshav8605/checkout_page/actions/workflows/ci.yml)

## Overview & Features
**Mini Store Checkout** is a lightweight, accessible single-page checkout application designed for correctness, deterministic state handling, and automated browser verification. Customers can add fixed synthetic products (Notebook and Mug) to their cart, adjust quantities using interactive steppers or direct input, validate customer name input with explicit inline alerts and programmatic focus management, and submit an order with simulated asynchronous processing. The application features zero floating-point math, strict client-side validation, clean state lifecycle without storage leaks, and a comprehensive test suite across unit and Playwright end-to-end tests.

### Tech Stack
- **Framework & Language**: React 18 (in `React.StrictMode`), TypeScript 5.7 (strict mode with `noImplicitAny`, `noUncheckedIndexedAccess`, and strict null checks), Vite 6.
- **Styling**: Plain, responsive, mobile-first CSS (CSS custom properties, flexbox/grid layout, no UI framework or inline style sprawl).
- **State Management**: React `useReducer` paired with pure domain modules (no external state libraries).
- **Testing**: Vitest 2.1 (isolated domain unit tests) and Playwright 1.49 (Chromium automated end-to-end browser tests).
- **Code Quality**: ESLint 9 (flat config) with `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, and `eslint-plugin-playwright`.

---

## Prerequisites
- **Node.js**: v18 LTS or v20+ / v22+ LTS (developed and verified on Node `v22.17.0`).
- **npm**: v9+ / v10+ (verified on npm `10.9.2`).
- **Operating System**: Windows, macOS, or Linux.

---

## Installation & Setup

1. **Clone or navigate into the repository**:
   ```bash
   git clone <repository-url>
   cd fynd_assignment
   ```

2. **Install project dependencies**:
   ```bash
   npm install
   ```

3. **Install the Playwright Chromium browser binary**:
   ```bash
   npx playwright install chromium
   ```

---

## Running the Application

Start the local Vite development server:
```bash
npm run dev
```
Open your browser and navigate to:
**[http://localhost:5173](http://localhost:5173)**

The server starts with strict port binding on `5173`, ensuring automated tests and manual inspection target the exact same port.

---

## Running Tests & Reports

### 1. Domain Unit & Coverage Tests (Vitest)
Executes isolated tests for money formatting, cart selectors, integer math, validation rules, cryptographically secure reference generation, fast-check properties, and reducer state transitions:
```bash
# Run unit tests
npm run test:unit

# Run tests with V8 coverage report & threshold enforcement
npm run test:coverage
```

### 2. Browser End-to-End Tests (Playwright)
Playwright automatically boots the web server and runs automated browser tests against `http://localhost:5173`:
- **Run all E2E tests**:
  ```bash
  npm run test:e2e
  ```
- **Run smoke tests only (`@smoke` tagged)**:
  ```bash
  npm run test:smoke
  ```
- **Run entire test suite (Vitest + Playwright)**:
  ```bash
  npm run test:all
  ```
- **Headed mode** (visible browser window):
  ```bash
  npm run test:e2e:headed
  ```
- **Interactive UI mode** (time-travel debugging, step inspection):
  ```bash
  npm run test:e2e:ui
  ```
  *(or `npx playwright test --ui`)*

### 3. Test Reports and Traces
- **Open HTML Test Report**:
  ```bash
  npm run test:e2e:report
  ```
  *(or `npx playwright show-report`)*
- **View Failure Traces**:
  Traces and failure artifacts are retained automatically in `test-results/`. Inspect any trace with:
  ```bash
  npx playwright show-trace test-results/<test-dir>/trace.zip
  ```

---

## Automated Core Tests Summary

The automated suite in `tests/e2e/checkout.spec.ts` covers the three primary checkout scenarios outlined in [docs/TEST_PLAN.md](docs/TEST_PLAN.md):

1. **TC-01: Successful checkout produces a confirmation**
   - **What it verifies**: The complete customer happy path. Adds Notebook ($19.99) and Mug ($7.49) to the cart, confirms the derived total is `$27.48`, fills the buyer name "Asha Verma", and submits the order. Asserts that the heading "Order confirmed" appears, exactly one confirmation section is rendered, the buyer name and total are present, and the order reference strictly matches the regex `/^ORD-[A-HJ-NP-Z2-9]{8}$/`.
2. **TC-02: Missing required field blocks checkout**
   - **What it verifies**: Validation integrity and state preservation. Adds Notebook with quantity 2 (line and order total `$39.98`), leaves the name blank, and attempts to submit. Asserts that the exact alert text `"Please enter your name."` is displayed, no confirmation is shown, cart items and quantities are fully preserved, and zero `"[checkout] order submitted"` console logs are emitted. Then fills "Asha Verma" and submits, confirming that the order completes cleanly once the block is resolved.
3. **TC-03: Quantity change updates the exact total**
   - **What it verifies**: Arithmetic accuracy without floating-point drift across cart adjustments. Adds Notebook and Mug (total `$27.48`), sets Notebook quantity to 3 (line `$59.97`, order `$67.46`), increases Mug to 2 via stepper (line `$14.98`, order `$74.95`), decreases Notebook to 2 via stepper (line `$39.98`, order `$54.96`), and removes Mug (order `$39.98`). Asserts exact string matches at each step.

---

## Manual Exploratory Tests Guide

Manual test scenarios and exploratory charters are defined in [docs/TEST_PLAN.md](docs/TEST_PLAN.md). To reproduce them manually:

### MT-01: Empty Cart Validation
1. Launch `npm run dev` and open `http://localhost:5173`.
2. Leave the cart completely empty (confirming `"No items yet. Add a product to get started."` and order total `"$0.00"`).
3. Type `"John Doe"` into the **Full name** input.
4. Click **Place Order** (or press Enter).
5. **Expected result**: Submission is blocked; the error alert `"Your cart is empty. Add at least one item before placing your order."` appears directly above the Place Order button; keyboard focus shifts automatically to the cart error region; check DevTools console to verify zero `"[checkout] order submitted"` messages appear.

### MT-02: Rapid Double-Click & Concurrency Guard (under 6x CPU Throttling)
1. In Chromium, open DevTools (`F12`), switch to the **Performance** tab, click the gear icon, and set **CPU** to **6x slowdown**.
2. Switch to the **Console** tab.
3. Click **Add Notebook to cart** and type `"Fast Clicker"` into the name input.
4. Rapidly double-click or triple-click the **Place Order** button (or press Enter repeatedly in quick succession).
5. **Expected result**:
   - The button immediately becomes disabled.
   - The status text `"Processing your order..."` (`role="status"`) renders below the button.
   - In the DevTools Console, filter for `[checkout]` and verify that `"[checkout] order submitted ORD-..."` is logged **exactly once**.
   - After the ~600ms simulated delay, exactly one **Order confirmed** section appears.

### Test Evidence Directory
Screenshots, video recordings, and console logs from manual exploratory sessions or defect investigations belong in the [evidence/](evidence/) directory (which is explicitly tracked by git).

---

## Project Structure & Key Design Decisions

```text
├── docs/
│   ├── PROJECT_SPEC.md       # Immutable specification & source of truth
│   ├── TEST_PLAN.md          # Multi-tier test strategy, risk register, test cases
│   └── TEST_RESULTS.md       # Execution report, defect log, test effectiveness check
├── evidence/                 # Saved artifacts, screenshots, and logs (git tracked)
├── src/
│   ├── components/           # UI layer (React components)
│   │   ├── Cart.tsx          # Cart container & order total
│   │   ├── CartLine.tsx      # Individual line item, stepper controls, remove button
│   │   ├── CheckoutForm.tsx  # Name input, inline alerts, submit button
│   │   └── ProductList.tsx   # Fixed synthetic catalogue
│   ├── domain/               # Pure TypeScript business logic (ZERO React imports)
│   │   ├── cart.ts           # Cart selectors, line totals, quantity sanitisation
│   │   ├── checkoutReducer.ts# Pure state machine reducer & action definitions
│   │   ├── money.ts          # USD currency formatting via Intl.NumberFormat
│   │   ├── products.ts       # Synthetic products (Notebook: 1999¢, Mug: 749¢)
│   │   ├── reference.ts      # Cryptographic order reference generator
│   │   └── validation.ts     # Pure validation rules & exact copy string constants
│   ├── App.tsx               # Root component wiring useReducer, submit seam & confirmation
│   ├── index.css             # Responsive plain CSS styles
│   └── main.tsx              # Application entry point with React.StrictMode
├── tests/
│   └── e2e/
│       ├── checkout.spec.ts  # Exactly 3 core Playwright E2E tests
│       └── pages/
│           └── CheckoutPage.ts# Page Object Model encapsulating accessible locators & actions
├── playwright.config.ts      # Playwright runner configuration (Chromium, webServer)
├── vite.config.ts            # Vite build and server configuration
└── tsconfig.json             # Strict TypeScript compiler options
```

### Architectural & Design Highlights
1. **Integer Cents Representation**: All prices, line totals, and order totals are stored and manipulated as integer cents (`number`) across the entire domain layer. Conversion to decimal currency strings occurs solely at render time via `formatCents()` (`Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`), entirely avoiding IEEE 754 floating-point drift.
2. **Derived Totals**: Neither line totals nor the order total are stored in state. They are computed dynamically at render time through pure selectors (`lineTotalCents`, `orderTotalCents`), preventing stale or out-of-sync totals.
3. **Triple Duplicate-Submit Protection**: To prevent duplicate orders from rapid clicking or Enter key submission under latency, protection is enforced across three distinct layers:
   - *UI layer*: The "Place Order" button is immediately disabled upon click.
   - *Synchronous lock*: A React `useRef(false)` lock (`isSubmittingRef.current`) evaluates synchronously inside the event handler before any asynchronous ticks.
   - *Reducer guard*: `SUBMIT_STARTED` transitions state only when `state.status === 'editing'`; redundant dispatches return the exact same state reference.
4. **StrictMode-Safe Reference Generation**: The order reference format (`ORD-` + 8 characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`) is generated in the asynchronous submit handler via `crypto.getRandomValues` and passed into `ORDER_CONFIRMED` as an action payload. Generating it outside the reducer keeps the reducer 100% pure and immune to `React.StrictMode` double-invocation side effects.
5. **No Client-Side Persistence**: Per specification, `localStorage`, `sessionStorage`, and cookies are omitted. Every page refresh restores a clean state.
6. **Accessible Error Handling & Focus Management**: Input errors use `role="alert"`, `aria-invalid`, and `aria-describedby`. Upon validation failure, programmatic focus moves to the first invalid control (`nameInput` or the `cartError` region).

---

## Known Limitations & Out of Scope
- **Synthetic Product Set**: The product catalogue is hardcoded to two fixed items (Notebook and Mug) for demonstration.
- **Simulated Payment & Backend**: No real backend or payment processing exists; order confirmation is simulated after ~600ms.
- **Single Currency**: Only USD (`$`) in `en-US` locale is supported.
- **Browser Scope**: E2E test suite targets Chromium; Firefox and Safari are not automated in this assignment.

---

## Documentation Links
- [Project Specification (docs/PROJECT_SPEC.md)](docs/PROJECT_SPEC.md)
- [Test Plan & Risk Matrix (docs/TEST_PLAN.md)](docs/TEST_PLAN.md)
- [Test Results & Effectiveness Report (docs/TEST_RESULTS.md)](docs/TEST_RESULTS.md)

