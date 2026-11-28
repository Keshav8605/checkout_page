# Orderly — Single-Page Checkout Application

[![CI](https://github.com/Keshav8605/checkout_page/actions/workflows/ci.yml/badge.svg)](https://github.com/Keshav8605/checkout_page/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/badge/Coverage-98.69%25-brightgreen.svg)](docs/TEST_RESULTS.md)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](package.json)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg)](package.json)
[![Playwright](https://img.shields.io/badge/Playwright-1.49-green.svg)](playwright.config.ts)

Orderly is a deterministic, accessible single-page checkout web application built with React 18, TypeScript, and Vite. Designed specifically for financial exactness and zero-drift state management, Orderly eliminates floating-point arithmetic errors by calculating all pricing in integer cents (paise in INR), enforces single-submission idempotency via a three-tier concurrency lock, and guarantees clean ephemeral lifecycles without browser storage leaks. Backed by a comprehensive automated test pyramid spanning 57 Vitest unit & fast-check property tests and 15 Playwright E2E scenarios, it delivers bulletproof reliability from cart steppers to order confirmation.

---

## Happy Path Preview

![Orderly Checkout Happy Path](evidence/happy-path.png)

*Orderly confirmation view rendering customer name, formatted order total in INR, Crockford-subset reference code (`ORD-XXXXXXXX`), estimated delivery date, and a "Start new order" clean reset action.*

---

## State Machine Architecture

The checkout lifecycle is driven by a pure, deterministic `useReducer` finite state machine paired with domain selectors:

```mermaid
stateDiagram-v2
    [*] --> editing: App Initialized (clean state)

    state editing {
        [*] --> EmptyCart
        EmptyCart --> PopulatedCart: ADD_ITEM (headphones / smartwatch)
        PopulatedCart --> PopulatedCart: ADD_ITEM / REMOVE_ITEM / SET_QUANTITY [1..99]
        PopulatedCart --> EmptyCart: Remove all items
        PopulatedCart --> PopulatedCart: SET_NAME / SAVE_ADDRESS / APPLY_COUPON
        PopulatedCart --> PopulatedCart: SHOW_ERRORS (Validation failure, focus shift)
    }

    editing --> submitting: Submit Event (Valid inputs & 3-Tier Lock Acquired)
    
    state submitting {
        [*] --> Processing: UI button disabled + useRef lock + status guard
        Processing --> ConfirmationGenerated: ~600ms simulated processing
    }

    submitting --> confirmed: ORDER_CONFIRMED (Strict-Mode safe reference)

    state confirmed {
        [*] --> OrderSummary: Display ref code, recipient, delivery info
    }

    confirmed --> editing: RESET ("Start new order" clears all state)
```

---

## Testing Strategy & Honest Metrics

Orderly implements an inverted-cost test pyramid that couples fast domain property tests with realistic browser automation.

```text
               ▲
              / \
             /   \      E2E Browser Tests (Playwright)
            / 15  \     15 Scenarios (TC-01 .. TC-15)
           /-------\    @smoke (5) & @regression (15)
          /         \
         /  5 Suites \  Property-Based Tests (fast-check)
        /  (500 runs) \ Arbitrary invariant & boundary checks
       /---------------\
      /                 \  Domain Unit Tests (Vitest)
     /      57 Tests     \ Money, Cart, Reducer, Validation,
    /                     \ Products, Reference modules
   /-----------------------\
```

### Verified Test Numbers
| Metric | Real Output / Value | Evidence & Notes |
| :--- | :--- | :--- |
| **Unit & Property Tests** | **57 passed** across 7 files | Executed in 1.84s via `npm test` ([`docs/TEST_RESULTS.md`](docs/TEST_RESULTS.md)) |
| **fast-check Properties** | **5 suites** (500 trial runs) | Integer total, total $\ge 0$, coupon cap, math invariant, $[1, 99]$ clamp |
| **End-to-End Tests** | **15 passed** (45/45 runs with `--repeat-each=3`) | Zero `waitForTimeout` calls; 100% web-first auto-waiting locators |
| **Domain Statements** | **98.69%** | Exceeds enforced 90% threshold in `vitest.config.ts` |
| **Domain Branches** | **96.59%** | Exceeds enforced 90% threshold in `vitest.config.ts` |
| **Domain Lines** | **98.69%** | Exceeds enforced 90% threshold in `vitest.config.ts` |
| **Mutation Score** | **75%** (3/4 caught) | M1, M2, M4 killed by core tests; M3 caught by double-click TC-11 & MT-02 |
| **Browsers Covered** | **Chromium, Firefox, WebKit** | Chromium on PRs/push; full 3-browser matrix nightly via GitHub Actions |
| **Accessibility (A11y)** | **100% Passing** | Semantic `<form noValidate>`, `role="alert"`, `role="status"`, focus shifts |

---

## Run It in 3 Commands

Get the application running locally in three quick steps:

```bash
# 1. Clone repository and enter directory
git clone https://github.com/Keshav8605/checkout_page.git && cd checkout_page

# 2. Install dependencies and Playwright Chromium binary
npm install && npx playwright install chromium

# 3. Start development server on strict port 5173
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## Test Execution Commands

```bash
# Run unit & property tests with V8 coverage report
npm test

# Run Playwright smoke tests (@smoke tagged)
npm run test:smoke

# Run full end-to-end regression suite
npm run test:e2e

# Run all tests together (Vitest + Playwright)
npm run test:all

# Verify TypeScript compilation and ESLint
npm run typecheck && npm run lint

# Production build bundle
npm run build
```

---

## Key Design Decisions

### 1. Integer Cents for Money
Floating-point numbers (`0.1 + 0.2 !== 0.3`) create rounding drift and currency calculation errors. In Orderly, every price, line item, discount, and total is stored and computed strictly as integer cents (paise in INR, e.g. ₹2,499 = `249900` cents). Float math is strictly forbidden. Division by 100 and formatting via `Intl.NumberFormat('en-IN')` happen exclusively at the final rendering boundary.

### 2. Three-Tier Submission Lock
To prevent duplicate orders and double-charges under latency or user button spam, Orderly implements three redundant defense layers:
1. **UI Layer**: The "Place Order" button is instantly disabled (`disabled={disabled || isSubmitting}`).
2. **Handler Layer**: A synchronous `useRef(false)` flag trips immediately inside the submit handler, rejecting subsequent clicks before React schedules any re-renders.
3. **State Machine Layer**: The reducer rejects any `SUBMIT_STARTED` action unless `status === 'editing'`, guaranteeing atomic transitions to `submitting`.

### 3. Observable `console.info` Seam
Orderly emits `console.info('[checkout] order submitted', reference)` exactly once when an order is genuinely submitted. Because `React.StrictMode` mounts components twice in development, generating references or emitting side-effects inside reducers or render cycles would cause duplicate emissions. By binding the seam to the validated submit handler, automated tests capture the exact telemetry via `page.on('console')` to verify idempotency.

### 4. Why No Client-Side Persistence
Client storage (`localStorage`, `sessionStorage`, cookies) introduces stale cart state, invalid coupon leaks, and privacy concerns on shared devices. A checkout flow is inherently transactional and temporal. Orderly ensures that every page load starts in a pristine state, and clicking "Start new order" or refreshing the browser cleanly resets the state machine with zero residual footprint.

---

## What I Would Test Next

Given additional engineering cycles, the following areas would be extended:

1. **Network Disruption & Offline Reconnection**: Introduce simulated packet drops, HTTP timeouts, and offline states during the `submitting` phase to verify graceful retry messaging without double-submits.
2. **Server-Side Idempotency Keys**: Verify header integration with an API gateway using `Idempotency-Key: ORD-<reference>` to ensure backend deduplication.
3. **Complex Promotional Bundles**: Test multi-tier discounts (e.g. "Buy 1 Get 1 at 50% off", category-specific coupons, and minimum order subtotal thresholds).
4. **Automated WCAG 2.2 AA Audit**: Integrate `@axe-core/playwright` into the E2E pipeline to continuously audit color contrast, touch target sizes (44x44px), and screen-reader announcements.
5. **Visual Regression Testing**: Add Playwright pixel snapshot comparisons across mobile (375px) and desktop (1280px) viewports to catch CSS layout shifts.

---

## Documentation Index

- [Project Specification (`docs/PROJECT_SPEC.md`)](docs/PROJECT_SPEC.md) — Source of truth and formal business rules
- [Professional Test Plan (`docs/TEST_PLAN.md`)](docs/TEST_PLAN.md) — Scope, risk matrix, pyramid counts, entry/exit criteria
- [Requirements Traceability Matrix (`docs/TRACEABILITY.md`)](docs/TRACEABILITY.md) — Full R1..R11 coverage mapping
- [Defect Log & Bug Reports (`docs/BUG_REPORTS.md`)](docs/BUG_REPORTS.md) — Real defects, root cause analyses, and fix commits
- [Execution & Results Report (`docs/TEST_RESULTS.md`)](docs/TEST_RESULTS.md) — Real test terminal logs, repeat runs, and CI evidence
