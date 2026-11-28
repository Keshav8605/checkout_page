# Orderly: Professional Quality Assurance & Test Plan

**Application**: Orderly Single-Page Checkout  
**Specification Reference**: [`docs/PROJECT_SPEC.md`](PROJECT_SPEC.md)  
**Target Environment**: Web (Desktop & Mobile Viewports, Chromium / Firefox / WebKit)  
**Date of Plan**: 2026-11-28  
**Quality Engineering Lead**: QA & Core Engineering Team  

---

## 1. Executive Summary & Quality Strategy

The Orderly checkout application is an accessible, deterministic, client-side single-page checkout flow. Because financial transactions demand absolute precision, the primary quality goals are:
1. **Financial Exactness**: Zero floating-point arithmetic drift; 100% integer cents calculation across line items, quantity adjustments, tax, shipping, and coupon caps.
2. **Submission Idempotency**: Strict single-submission guarantee preventing duplicate orders and double charges even under high latency, fast double-clicks, or Enter-key spam.
3. **Rigorous Input Validation & State Integrity**: Transparent, non-destructive validation for customer details and cart bounds, paired with programmatic keyboard focus management and screen-reader accessibility.
4. **Zero-Leak Lifecycle**: Strict client-side ephemerality with zero persistent storage leaks across sessions.

Our strategy employs a multi-tiered test architecture comprising pure domain unit tests, property-based tests via `fast-check`, Page-Object-Model (POM) end-to-end browser automation via Playwright, and scheduled cross-browser matrix CI execution.

---

## 2. Test Scope

### 2.1 In Scope
- **Product Catalog & Cart Manipulation**:
  - Adding active catalog items: Wireless Headphones (₹2,499 / 249,900¢) and Smart Watch (₹3,499 / 349,900¢).
  - Integer quantity adjustment via steppers (`+` / `-`) and direct keyboard input.
  - Quantity bounds sanitisation: clamping within $[1, 99]$, flooring decimals, and reverting invalid/non-numeric inputs to prior valid values.
  - Removing line items and clearing the cart.
- **Pricing & Monetary Calculations**:
  - Exact integer paise arithmetic for line totals (`priceCents * quantity`) and order subtotal.
  - Coupon `DUO10` logic: $\min(\text{round-half-up}(\text{subtotal} \times 10\%), 50000\text{ cents})$ with case-insensitivity and whitespace trimming.
  - Dynamic button disabling for empty coupon inputs.
  - Tax calculation (0% baseline) on post-discount subtotal.
  - Shipping calculation (Free / 0¢ baseline).
  - Formatting in Indian Rupee (`₹`) with `en-IN` numbering grouping (e.g. `₹2,499`, `₹12,495`, `₹2,47,401`).
- **Shipping Address & Customer Validation**:
  - Mandatory "Full name" validation (non-empty, whitespace-only rejection, $\le 80$ characters).
  - Mandatory "Street address" validation (non-empty, whitespace-only rejection).
  - Seamless toggle between editing input fields and saved recipient summary card.
  - "Edit" action restoring inputs with preserved data.
  - Automatic focus shifting to the first invalid field upon validation failure.
- **Payment Method Selection**:
  - Selection and tab switching between **Card**, **UPI**, and **Wallet**.
  - Preservation of payment method through submission.
- **Order Submission & Concurrency Guards**:
  - Triple-layer submission lock: UI button disablement, synchronous `useRef` guard, and reducer `status === 'editing'` transition check.
  - Single console log seam verification: `[checkout] order submitted ORD-<reference>`.
  - Generation of cryptographically random, Crockford-subset reference codes matching `/^ORD-[A-HJ-NP-Z2-9]{8}$/`.
- **Accessibility & Ephemeral Lifecycle**:
  - Accessible name bindings (`Place Order`), `role="alert"`, `role="status"`, `aria-invalid`, `aria-describedby`.
  - State reset on "Start new order" and browser reload.

### 2.2 Out of Scope
- Backend database persistence, server-side session management, or microservices.
- Live payment processor tokenization or PCI-DSS gateway integrations.
- User accounts, order history tracking, or authentication servers.
- Browser storage persistence (`localStorage`, `sessionStorage`, cookies).

---

## 3. Risk Matrix (Likelihood x Impact)

Risks are systematically classified across likelihood (Low, Medium, High) and impact (Low, Medium, High, Critical) to guide test coverage and fault-injection priorities.

| Risk ID | Risk Description | Likelihood | Impact | Severity / Priority | Mitigation & Verification Method |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **R-MONEY** | **Floating-point drift & rounding errors**: Rounding errors or precision loss resulting in customer over/undercharge. | Med | Critical | **Critical (P0)** | Strict integer cents everywhere (1 INR = 100 paise). Pure domain math with fast-check property tests (`properties.test.ts`) and exact assertions in `cart.test.ts` and `TC-01`, `TC-03`, `TC-04`, `TC-06`. |
| **R-DUP** | **Duplicate order creation**: Double-clicking or Enter spam triggers duplicate orders and multiple console submissions. | High | High | **High (P0)** | 3-layer guard: disabled submit button, synchronous `useRef` lock in handler, and reducer status guard. Verified in `TC-11` and `checkoutReducer.test.ts`. |
| **R-VAL** | **Invalid or missing customer data**: Orders submitted with empty cart, blank name, or whitespace-only address. | High | High | **High (P0)** | Client-side validation in `validation.ts`. Submission is blocked, inline `role="alert"` errors render, and focus shifts to the first failing field. Verified in `validation.test.ts`, `TC-02`, `TC-08`, and `TC-12`. |
| **R-A11Y** | **Accessibility & keyboard navigation failure**: Screen reader announcements missing, focus lost on error, or Enter key broken. | Med | High | **High (P1)** | WAI-ARIA alert roles, semantic HTML `<form noValidate>`, programmatic focus management via `useEffect`, and accessible button labels. Verified in `TC-08`, `TC-12`. |
| **R-COUPON**| **Coupon boundary overrun**: Discount exceeds 10% subtotal or surpasses the ₹500 cap on large orders. | Med | High | **High (P1)** | Pure calculation helper with mathematical clamping $\min(\text{discount}, 50000)$. Property tests verifying discount $\le 50000$ and subtotal bounds. Verified in `cart.test.ts`, `TC-06`, `TC-07`. |
| **R-RESET** | **State leakage across orders**: Customer data, coupon, or cart items persist into a subsequent order or after refresh. | Low | Med | **Medium (P2)** | Ephemeral state architecture with pure reducer `RESET` and zero local storage. Verified in `TC-14`, `TC-15`. |

---

## 4. Test Pyramid & Distribution

The test suite follows an inverted-cost test pyramid with extensive unit and property testing at the base, and targeted, robust browser automation at the peak.

```text
               ▲
              / \
             /   \      E2E Browser Tests (Playwright)
            / 15  \     15 Scenarios (TC-01 .. TC-15)
           /-------\    @smoke (5) & @regression (15)
          /         \
         /  5 Suites \  Property-Based Tests (fast-check)
        /  (500 runs) \ Invariant & boundary validation
       /---------------\
      /                 \  Domain Unit Tests (Vitest)
     /      57 Tests     \ Pure logic: Money, Cart, Reducer,
    /                     \ Validation, Products, Reference
   /-----------------------\
```

### Real Test Inventory Counts
1. **Unit & Property Tests (Vitest 2.1 + fast-check 4.11)**:
   - **`cart.test.ts`**: 22 tests (line totals, subtotals, coupon math, case/whitespace handling, cap boundary, empty cart).
   - **`checkoutReducer.test.ts`**: 12 tests (state transitions, concurrency locking, SHOW_ERRORS, RESET, immutability).
   - **`validation.test.ts`**: 11 tests (empty cart, blank name, whitespace name, 80-char limit, street address validation).
   - **`properties.test.ts`**: 5 property suites (100 runs each = 500 executions):
     1. Total is always an integer.
     2. Total is always non-negative ($\ge 0$).
     3. Discount never exceeds subtotal or ₹500 (50,000 cents).
     4. Arithmetic invariant: $\text{Total} = \text{Subtotal} - \text{Discount} + \text{Tax} + \text{Shipping}$.
     5. `sanitizeQuantity` returns an integer in $[1, 99]$ for any arbitrary input.
   - **`reference.test.ts`**: 3 tests (Crockford regex, uniqueness over 200 runs, length check).
   - **`money.test.ts`**: 2 tests (zero, small, large amounts, Indian numbering grouping).
   - **`products.test.ts`**: 2 tests (active catalog integrity and price constants).
   - **Total Unit & Property Tests**: **57 passed** across 7 files with **98.69% statement** and **96.59% branch** coverage.

2. **End-to-End Browser Tests (Playwright 1.49)**:
   - **15 Automated Test Cases**:
     - `TC-01` (`@smoke`, `@regression`): Happy path checkout with headphones and smartwatch.
     - `TC-02` (`@regression`): Missing required name field blocks checkout; cart preserved.
     - `TC-03` (`@regression`): Multi-item quantity changes update exact total.
     - `TC-04` (`@smoke`, `@regression`): Valid coupon DUO10 updates total.
     - `TC-05` (`@regression`): Invalid coupon displays error and preserves total.
     - `TC-06` (`@regression`): DUO10 discount cap at ₹500 on large cart.
     - `TC-07` (`@regression`): Removing coupon restores original subtotal.
     - `TC-08` (`@smoke`, `@regression`): Address validation, whitespace rejection, focus management.
     - `TC-09` (`@regression`): Save address then Edit restores inputs with values.
     - `TC-10` (`@smoke`, `@regression`): Payment method switching (Card, UPI, Wallet) and submission.
     - `TC-11` (`@regression`): Double-click and Enter spam idempotency (exactly 1 confirmation & 1 console seam).
     - `TC-12` (`@regression`): Empty cart submission blocked with alert and focused.
     - `TC-13` (`@regression`): Quantity input sanitisation (`0`, `-5`, `abc`, `150` $\to$ `99`).
     - `TC-14` (`@smoke`, `@regression`): "Start new order" fully resets application state.
     - `TC-15` (`@regression`): Browser reload clears all state (ephemeral by design).
   - **Total E2E Runs**: 15 tests $\times$ 3 repeats = **45 passed executions** with 0 flakiness and zero `waitForTimeout`.

---

## 5. Entry and Exit Criteria

### 5.1 Entry Criteria
Before deploying a build candidate or running full regression:
- [x] Code passes TypeScript compilation with zero type errors (`npm run typecheck`).
- [x] Code passes ESLint with zero errors or warnings (`npm run lint`).
- [x] Vite production build completes successfully (`npm run build`).
- [x] Local Vite development server starts with strict port binding on port 5173.

### 5.2 Exit Criteria (Ship Readiness)
The checkout system is certified ready for release when:
- [x] **100% of Unit Tests Pass**: All 57 Vitest tests in `src/domain/` pass.
- [x] **Coverage Thresholds Met**: Code coverage exceeds **90% statements and branches** on all domain modules (achieved **98.69% lines**, **96.59% branches**).
- [x] **E2E Flakiness-Free**: 15 Playwright E2E tests pass across 3 consecutive runs (`--repeat-each=3`) without timeouts or test retries.
- [x] **Zero Open High/Critical Defects**: No unresolved P0 or P1 bugs exist in `docs/BUG_REPORTS.md`.
- [x] **CI Pipeline Green**: GitHub Actions workflow passes build, lint, typecheck, coverage threshold verification, and Playwright execution.
