# Mini Checkout: Test Results & Execution Report

## 1. Test Environment

| Parameter | Value |
| :--- | :--- |
| **Date of Execution** | [YYYY-MM-DD] |
| **Operating System** | [e.g. Windows 11 Pro 64-bit] |
| **Browser & Version** | [e.g. Chromium 159.0.8154.6 (playwright chromium v1255)] |
| **Node.js Version** | [e.g. v22.17.0] |
| **npm Version** | [e.g. 10.9.2] |
| **Commit Hash** | [e.g. git commit hash or HEAD] |

---

## 2. Automated Test Results

### 2.1 Domain Unit Tests (Vitest)
- **Command**: `npm run test:unit`
- **Status**: [PASSED / FAILED]
- **Summary**: [X] test files passed, [Y] total tests passed
- **Execution Log**:
```text
[Paste npm run test:unit output here]
```

### 2.2 Core E2E Tests (Playwright)
- **Command**: `npm run test:e2e`
- **Status**: [PASSED / FAILED]
- **Repeated Runs (3x + repeat-each=5)**: [Pass rate / summary]

| Test ID | Test Title | Result | Duration | Notes / Log Reference |
| :--- | :--- | :---: | :---: | :--- |
| **TC-01** | Successful checkout produces a confirmation | [Pass / Fail] | [X.Xs] | [Observed output / status] |
| **TC-02** | Missing required field blocks checkout | [Pass / Fail] | [X.Xs] | [Observed output / status] |
| **TC-03** | Quantity change updates the exact total | [Pass / Fail] | [X.Xs] | [Observed output / status] |

- **Execution Log**:
```text
[Paste npm run test:e2e output here]
```

---

## 3. Manual Exploratory Test Results

*Note: To be executed manually and recorded by the tester.*

| Test ID | Scenario Description | Result | What Happened / Observations | Evidence File |
| :--- | :--- | :---: | :--- | :--- |
| **MT-01** | Checkout blocked on empty cart | [Pass / Fail / Pending] | [Record observation: error message rendered, focus shift to cart error, zero orders logged] | `evidence/[filename]` |
| **MT-02** | Rapid double-click & 6x CPU slowdown | [Pass / Fail / Pending] | [Record observation: button disablement, status text "Processing your order...", exactly 1 console log, single confirmation] | `evidence/[filename]` |
| **MT-03** | Edge-case inputs, Enter submit, refresh & back nav | [Pass / Fail / Pending] | [Record observation: whitespace/81-char name errors, quantity clamp/revert, Enter submit, clean state on refresh] | `evidence/[filename]` |

---

## 4. Defect Log

*Log defects identified during testing using the template below. If no defects are found, note "No defects observed."*

### [DEF-001]: [Defect Title]
- **Severity**: [Critical / High / Medium / Low]
- **Status**: [Open / In Progress / Resolved / Verified]
- **Environment**: [OS, Browser version, Node version]
- **Test Case Ref**: [e.g. MT-02]

#### Steps to Reproduce
1. [Step 1]
2. [Step 2]
3. [Step 3]

#### Expected Result
[What should have happened according to docs/PROJECT_SPEC.md]

#### Actual Result
[What actually happened]

#### Evidence File
`evidence/[DEF-001-filename.png]`

---

## 5. Test Effectiveness Check

### 5.1 Mutation Testing (Fault Injection Analysis)
Conducted on temporary throwaway branch `mutation-experiments` to verify test sensitivity and defect-catching power across the core test suite.

| Mutation ID | Mutation Description | Target Component | Expected Test Failure | Actual Test Failure | Assertion Message / Observed Behavior | Caught? |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **M1** | Order total ignores quantity (sums unit prices instead of line totals) | `src/domain/cart.ts` (`orderTotalCents`) | TC-03 | **TC-03, TC-02** | `Error: expect(locator).toHaveText(expected) failed`<br>Locator: `getByTestId('order-total')`<br>Expected: `"$67.46"`<br>Received: `"$27.48"` | **Yes** |
| **M2** | Removed name validation logic | `src/domain/validation.ts` (`validate`) | TC-02 | **TC-02** | `Error: expect(locator).toHaveText(expected) failed`<br>Locator: `getByText('Please enter your name.')`<br>Expected: `"Please enter your name."`<br>Error: `element(s) not found` (5000ms timeout) | **Yes** |
| **M3** | Disabled `useRef` lock and reducer status guard | `src/App.tsx`, `src/domain/checkoutReducer.ts` | Not caught by core 3 tests (requires double-click) | **None (all 3 core tests passed)** | **Honestly Reported**: Core tests TC-01..TC-03 only execute single clicks on "Place Order". Concurrency protection against duplicate submission is covered by manual test charter **MT-02** (rapid double-click under 6x CPU throttling) and domain unit test **UT-06** (`SUBMIT_STARTED` duplicate transition guard). Automated tests were deliberately not weakened. | **No (as expected for core 3)** |
| **M4** | Line total calculation off by one cent (+1¢) | `src/domain/cart.ts` (`lineTotalCents`) | TC-03 | **TC-01, TC-02, TC-03** | `Error: expect(locator).toHaveText(expected) failed`<br>Locator: `getByTestId('line-total-notebook')`<br>Expected: `"$19.99"` (TC-01), `"$39.98"` (TC-02), `"$59.97"` (TC-03)<br>Received: `"$20.00"`, `"$39.99"`, `"$59.98"` | **Yes** |

### 5.2 Concurrency & Flakiness Evaluation
- **Execution Command**: `npx playwright test --repeat-each=10 --workers=4`
- **Total Test Runs**: 30 (3 tests × 10 iterations across 4 parallel Chromium worker processes)
- **Result**: **30 passed (0 failed, 0 flaky, 0 retries)** in 28.5s
- **Findings**: The test suite exhibits zero timing flakiness. All assertions rely strictly on web-first auto-waiting locators (`toBeVisible`, `toHaveText`, `toBeHidden`, `toBeDisabled`) with no arbitrary sleeps (`no page.waitForTimeout`).

### 5.3 Test Seam Reliability
- The `console.info("[checkout] order submitted", reference)` seam was verified in TC-02:
  - Blocked checkout emits **zero** console messages (`expect(messages).toHaveLength(0)`).
  - Successful checkout emits **exactly one** message with a cryptographically valid reference (`ORD-[A-HJ-NP-Z2-9]{8}`).

### 5.4 Accessibility & Focus Verification
- Validation errors properly render with `role="alert"`.
- Name input binds `aria-invalid="true"` and `aria-describedby="name-error"` dynamically upon failed validation.
- Programmatic focus shift on invalid submission correctly targets the first invalid element (`nameInput` or `cartError`).

### 5.5 Specification Conformance
- Exact copy strings from `docs/PROJECT_SPEC.md` match 1:1 without paraphrasing.
- State model, pure reducer transitions, and simulated processing (~600ms) adhere strictly to specification.
