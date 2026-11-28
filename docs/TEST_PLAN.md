# Mini Checkout: Test Plan

## 1. Scope & Strategy

### In Scope
- Single-page React checkout flow: product display, cart line manipulation, customer detail validation, order submission, simulated processing, and confirmation.
- Pure domain business logic: integer cents money calculation, derived cart selectors, validation copy, cryptographically random order reference generation, and deterministic reducer state transitions.
- Client-side state transitions (`editing` -> `submitting` -> `confirmed`) and complete state reset (`RESET`).
- UI accessibility contract: accessible names, `role="alert"`, `role="status"`, `aria-invalid`, `aria-describedby`, Enter key submission via `<form noValidate>`, and focus management on validation failure.
- Multi-tier testing approach: Vitest unit tests for domain modules, Playwright browser E2E tests in Chromium, and structured manual exploratory testing.

### Out of Scope
- Backend API services, persistent databases, server-side validation, webhooks, or third-party network APIs.
- Payment gateways, credit card processing, payment authorization, or PCI compliance.
- Client-side persistence: `localStorage`, `sessionStorage`, cookies, or indexedDB (every page load starts from a clean state).
- Multi-browser cross-device matrix: Firefox, WebKit/Safari, native iOS/Android wrappers (testing focuses strictly on desktop/mobile Chromium viewport).
- Localization/internationalization beyond fixed USD and `en-US` formatting.
- User authentication, user profiles, or order history.

---

## 2. Test Environment & Approach

### Testing Levels
1. **Unit Testing (Vitest)**:
   - Validates pure domain logic in `src/domain/` with zero React dependencies.
   - Covers currency formatting, zero cents, integer totals (no float drift), quantity sanitisation/clamping, validation rules with exact copy strings, reference format/uniqueness across 200 iterations, and pure reducer state transitions.
2. **End-to-End Browser Testing (Playwright)**:
   - Executes headlessly or headed in Chromium against the live Vite server (`http://localhost:5173`).
   - Uses Page Object Model (`CheckoutPage`) prioritizing user-facing locators (`getByRole`, `getByLabel`) and `data-testid` where mandated by spec.
   - Strictly enforces web-first assertions (`toBeVisible`, `toHaveText`, `toBeHidden`, `toBeDisabled`) with zero hardcoded sleeps/timeouts (`no page.waitForTimeout`).
3. **Manual Exploratory Testing**:
   - Evaluates visual rendering, responsive layout down to mobile width (320px), DevTools CPU throttling (6x slowdown) for concurrency races, keyboard navigation, and browser lifecycle events (refresh, back button).

### Test Environment Specifications
- **Operating System**: Windows 11
- **Runtime**: Node.js v22.17.0, npm 10.9.2
- **Test Runners**: Vitest v2.1.9, Playwright v1.49.1 (Chromium 159.0.8154.6)
- **Local Server**: Vite v6.4.6 (`npm run dev -- --port 5173 --strictPort`)

---

## 3. Risk Register (Likelihood x Impact)

*Likelihood and Impact are assessed as High (H), Medium (M), or Low (L).*

| Risk ID | Risk Description | Likelihood | Impact | Priority | Mitigation / Test Coverage |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **R1** | **Wrong total / float errors**: Inaccurate line/order totals resulting from IEEE 754 floating-point drift. | Med | High | **High (P0)** | Money is stored and computed in integer cents; formatted only via Intl selector at display time. Covered by UT-01, UT-02, TC-01, TC-03. |
| **R2** | **Duplicate order on double-click**: Rapid repeated clicks or Enter submits trigger duplicate submissions. | High | High | **High (P0)** | 3-layer guard: disabled button, synchronous `useRef` lock, and reducer state guard. Seam `console.info` verifies single submission. Covered by UT-06, TC-02, MT-02. |
| **R3** | **Checkout with empty cart**: Order submitted without items in cart. | Med | High | **High (P0)** | Validation blocks submit; displays exact alert above submit button; moves focus to error. Covered by UT-04, MT-01. |
| **R4** | **Missing or whitespace name**: Blank, whitespace-only, or >80 char name accepted. | High | Med | **High (P1)** | Strict trim and length check; displays "Please enter your name." with `role="alert"`; moves focus to input. Covered by UT-04, TC-02, MT-03. |
| **R5** | **Data loss after validation error**: Form or cart wiped out when validation fails. | Med | High | **High (P1)** | Reducer `SHOW_ERRORS` preserves `items` and `name`. Covered by TC-02, MT-01, MT-03. |
| **R6** | **Quantity edge cases**: 0, negative, non-numeric, decimal, or >99 typed into input. | High | Med | **High (P1)** | Sanitisation helper reverts invalid inputs (<1, empty, NaN) to last valid value; clamps >99 to 99; floors decimals; decrease disabled at 1. Covered by UT-03, TC-03, MT-03. |
| **R7** | **Confirmation unclear / missing / duplicate**: Malformed reference, wrong buyer name/total, or multiple confirmation sections. | Low | High | **Med (P2)** | Single confirmation rendered; reference generated via crypto CSPRNG matching `/^ORD-[A-HJ-NP-Z2-9]{8}$/`. Covered by UT-05, TC-01. |
| **R8** | **State leaking between orders**: Stale cart or order details persist after reset or refresh. | Low | Med | **Med (P2)** | Clean page load without storage; pure `RESET` action returns `initialState`. Covered by UT-06, TC-01, MT-03. |
| **R9** | **Keyboard / Accessibility gaps**: Broken Enter submission, missing focus shift, or inaccessible alerts. | Med | Low | **Med (P3)** | Real `<form noValidate>` handles Enter; programmatic focus management; `aria-invalid` and `aria-describedby` linked. Covered by TC-02, MT-01, MT-02, MT-03. |

---

## 4. Test Case Table

| Test ID | Title | Priority | Risk Covered | Type | Preconditions | Steps | Expected Result |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| **TC-01** | Successful checkout produces a confirmation | P0 | R1, R7 | Automated (Playwright) | Clean session at `/`. | 1. Add Notebook.<br>2. Add Mug.<br>3. Fill name "Asha Verma".<br>4. Place order. | Order total is "$27.48". Heading "Order confirmed" visible. Exactly 1 confirmation element containing "Asha Verma", "$27.48", and reference matching `/^ORD-[A-HJ-NP-Z2-9]{8}$/`. |
| **TC-02** | Missing required field blocks checkout | P0 | R2, R4, R5 | Automated (Playwright) | Clean session at `/`. | 1. Add Notebook.<br>2. Set quantity to 2.<br>3. Leave name empty.<br>4. Click "Place Order".<br>5. Fill name "Asha Verma".<br>6. Click "Place Order". | Validation error "Please enter your name." displayed. No confirmation shown. Cart retains Notebook x2 ($39.98). Zero order submitted logs. After entering name, order confirms successfully with "$39.98". |
| **TC-03** | Quantity change updates the exact total | P0 | R1, R6 | Automated (Playwright) | Clean session at `/`. | 1. Add Notebook and Mug.<br>2. Set Notebook qty to 3.<br>3. Increase Mug to 2.<br>4. Decrease Notebook to 2.<br>5. Remove Mug. | 1. Order total "$27.48".<br>2. Notebook line "$59.97", total "$67.46".<br>3. Mug line "$14.98", total "$74.95".<br>4. Notebook line "$39.98", total "$54.96".<br>5. Mug removed, total "$39.98". |
| **MT-01** | Checkout blocked on empty cart | P0 | R3, R9 | Manual (Exploratory) | Clean session at `/`, cart empty. | 1. Open app.<br>2. Enter name "John Doe".<br>3. Click "Place Order" or press Enter. | Submit blocked; error "Your cart is empty. Add at least one item before placing your order." visible above button; focus shifts to cart error region; zero orders submitted. |
| **MT-02** | Rapid double-click & CPU 6x slowdown | P0 | R2, R9 | Manual (Exploratory) | DevTools open with 6x CPU throttling and Console tab visible. | 1. Add Notebook.<br>2. Enter name "Fast Clicker".<br>3. Rapidly double/triple click "Place Order" or press Enter repeatedly. | Button immediately disabled; status "Processing your order..." displayed; exactly 1 `[checkout] order submitted` message in console; single confirmation appears after ~600ms. |
| **MT-03** | Edge-case inputs, Enter submit, refresh & back nav | P1 | R4, R6, R8, R9 | Manual (Exploratory) | Browser open with DevTools. | 1. Test whitespace name ("   ") and 81 chars name.<br>2. Test qty inputs: "0", "-5", "abc", "150", "3.7".<br>3. Verify decrease disabled at qty 1.<br>4. Submit via Enter key in name field.<br>5. Refresh browser at cart and confirmation.<br>6. Test browser back/forward buttons.<br>7. Click "Start new order". | 1. Blocked with "Please enter your name.".<br>2. Sanitised: <1/non-numeric reverts to previous valid, >99 clamps to 99, decimals floored.<br>3. Decrease disabled at 1.<br>4. Triggers same validation handler.<br>5. Resets to clean state.<br>6. Remains single-page.<br>7. Resets to initial state. |
| **UT-01** | Currency formatting & zero | P1 | R1 | Unit (Vitest) | Money module. | Call `formatCents(1999)`, `formatCents(0)`, `formatCents(749)`. | Formats strictly to "$19.99", "$0.00", "$7.49". |
| **UT-02** | Integer line and order totals | P0 | R1 | Unit (Vitest) | Cart module. | Calculate 3 x Notebook (1999¢) and 3 x Notebook + 2 x Mug (749¢). | Line total 5997¢, order total 7495¢; no float drift. |
| **UT-03** | Quantity sanitisation helper | P1 | R6 | Unit (Vitest) | Cart module. | Pass 0, -1, NaN, 100, 3.7 to `sanitizeQuantity`. | Returns 1 (or fallback), 1, 1, 99, 3. |
| **UT-04** | Domain validation rules | P0 | R3, R4 | Unit (Vitest) | Validation module. | Validate empty cart, blank name, whitespace name, 81-char name, valid state. | Returns exact spec error messages or empty object. |
| **UT-05** | Order reference format & uniqueness | P1 | R7 | Unit (Vitest) | Reference module. | Generate 200 references. | All match `/^ORD-[A-HJ-NP-Z2-9]{8}$/` and 200 generated references are all distinct. |
| **UT-06** | Reducer purity & status transitions | P0 | R2, R8 | Unit (Vitest) | Reducer module. | Test `SUBMIT_STARTED` from editing vs submitting; duplicate submit; state freeze immutability; `RESET`. | Status transitions strictly guarded; duplicate submit returns same state reference; inputs unmutated. |

---

## 5. Traceability Matrix

| Risk ID | Risk Summary | Test Cases Covering Risk |
| :---: | :--- | :--- |
| **R1** | Wrong total / float errors | TC-01, TC-03, UT-01, UT-02 |
| **R2** | Duplicate order on double-click | TC-02, MT-02, UT-06 |
| **R3** | Checkout with empty cart | MT-01, UT-04 |
| **R4** | Missing or whitespace name | TC-02, MT-03, UT-04 |
| **R5** | Entered data lost after validation error | TC-02, MT-01, MT-03 |
| **R6** | Quantity edge cases (0, -1, NaN, >99) | TC-03, MT-03, UT-03 |
| **R7** | Confirmation unclear / missing / duplicate | TC-01, UT-05 |
| **R8** | State leaking between sessions or reset | TC-01, MT-03, UT-06 |
| **R9** | Keyboard & accessibility (Enter, focus, alerts) | TC-02, MT-01, MT-02, MT-03 |

---

## 6. Entry and Exit Criteria

### Entry Criteria
- Project passes type checking with zero errors (`npm run typecheck`).
- Project passes linting with zero warnings/errors (`npm run lint`).
- Unit test suite is 100% passing (`npm run test:unit`).
- Local web server builds and boots cleanly (`npm run dev`).

### Exit Criteria
- Automated test suite (TC-01, TC-02, TC-03) passes 100% with zero flakiness over repeated runs.
- All manual exploratory test charters (MT-01, MT-02, MT-03) executed and recorded in `docs/TEST_RESULTS.md`.
- Zero open High (P0) or Medium (P1) defects.
- Exact copy strings, accessible names, and testing seam verified against `docs/PROJECT_SPEC.md`.

---

## 7. Defect Report Template

```markdown
### DEF-[ID]: [Brief Title Describing Bug]
- **Severity**: Critical / High / Medium / Low
- **Status**: Open / In Progress / Resolved / Verified
- **Environment**: OS (e.g. Windows 11), Browser (e.g. Chromium 125.0), Node version
- **Test Case Ref**: [e.g. TC-02, MT-02]

#### Steps to Reproduce
1. Step 1...
2. Step 2...
3. Step 3...

#### Expected Result
[Detailed statement of what should have occurred per PROJECT_SPEC.md]

#### Actual Result
[Detailed statement of what actually occurred, including console output or DOM state]

#### Environment
- OS: [e.g. Windows 11]
- Browser: [e.g. Chromium 125]
- Node: [e.g. v22.17.0]

#### Evidence File
`evidence/[DEF-ID-filename.png]`
```
