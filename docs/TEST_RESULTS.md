# Orderly: Quality Execution & Test Results Report

**Application**: Orderly Single-Page Checkout  
**Specification**: [`docs/PROJECT_SPEC.md`](PROJECT_SPEC.md)  
**CI Pipeline Status**: [![CI](https://github.com/Keshav8605/checkout_page/actions/workflows/ci.yml/badge.svg)](https://github.com/Keshav8605/checkout_page/actions/workflows/ci.yml)  
**CI Workflow URL**: [https://github.com/Keshav8605/checkout_page/actions/workflows/ci.yml](https://github.com/Keshav8605/checkout_page/actions/workflows/ci.yml)  
**Date of Execution**: 2026-11-28  

---

## 1. Test Environment Specification

| Parameter | Execution Value |
| :--- | :--- |
| **Operating System** | Windows 11 Pro 64-bit |
| **Node.js Runtime** | `v22.17.0` |
| **Package Manager** | npm `10.9.2` |
| **Unit Test Framework** | Vitest `v2.1.8` + `@vitest/coverage-v8` `v2.1.8` |
| **Property Test Library** | fast-check `v4.11.0` |
| **E2E Automation Tool** | Playwright `v1.49.1` |
| **Browser Engines** | Chromium 131.0.6778.33 / Firefox 132.0 / WebKit 18.2 |
| **Local Web Server** | Vite `v6.4.6` (`http://localhost:5173`) |
| **Repository & Branch** | `Keshav8605/checkout_page` on branch `main` |

---

## 2. Automated Test Execution Summary

### 2.1 Domain Unit & Property-Based Tests (Vitest)
- **Command**: `npm test` (`vitest run src --coverage`)
- **Status**: **PASSED (100%)**
- **Test Files**: 7 passed (7 total)
- **Total Tests**: 57 passed (57 total)
- **Duration**: 1.84s

#### V8 Coverage Analysis & Threshold Enforcement
| File | % Statements | % Branch | % Functions | % Lines | Status ($\ge 90\%$) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **All Domain Files** | **98.69%** | **96.59%** | **100.00%** | **98.69%** | **PASSED** |
| `src/domain/cart.ts` | 95.50% | 94.59% | 100.00% | 95.50% | **PASSED** |
| `src/domain/checkoutReducer.ts` | 100.00% | 96.55% | 100.00% | 100.00% | **PASSED** |
| `src/domain/money.ts` | 100.00% | 100.00% | 100.00% | 100.00% | **PASSED** |
| `src/domain/products.ts` | 100.00% | 100.00% | 100.00% | 100.00% | **PASSED** |
| `src/domain/reference.ts` | 100.00% | 100.00% | 100.00% | 100.00% | **PASSED** |
| `src/domain/validation.ts` | 100.00% | 100.00% | 100.00% | 100.00% | **PASSED** |

#### Real Vitest Terminal Output
```text
 RUN  v2.1.8 K:/keshavnewbranch/fynd_assignment
      Coverage enabled with v8

 ✓ src/domain/cart.test.ts (22 tests) 15ms
 ✓ src/domain/validation.test.ts (11 tests) 9ms
 ✓ src/domain/products.test.ts (2 tests) 8ms
 ✓ src/domain/reference.test.ts (3 tests) 14ms
 ✓ src/domain/checkoutReducer.test.ts (12 tests) 15ms
 ✓ src/domain/money.test.ts (2 tests) 37ms
 ✓ src/domain/properties.test.ts (5 tests) 482ms

 Test Files  7 passed (7)
      Tests  57 passed (57)
   Start at  17:08:11
   Duration  1.84s (transform 371ms, setup 0ms, collect 934ms, tests 579ms)
```

---

### 2.2 End-to-End Browser Tests (Playwright)
- **Command**: `npx playwright test --repeat-each=3`
- **Status**: **PASSED (100%)**
- **Concurrency**: 8 parallel workers
- **Repeated Runs Execution**: 15 test cases $\times$ 3 repeats = **45 passed test executions**
- **Total Duration**: 48.2s
- **Flakiness Metric**: 0 flaky tests, 0 retries, 0 timeouts (0 `waitForTimeout` calls)

#### Detailed Results by Test Case
| Test ID | Tag | Title | Target Scenario | Pass Rate | Average Duration |
| :---: | :---: | :--- | :--- | :---: | :---: |
| **TC-01** | `@smoke` `@regression` | Successful checkout produces a confirmation | Happy path with 2 products, name entry, confirmation regex & total match | 3 / 3 (100%) | 6.6s |
| **TC-02** | `@regression` | Missing required field blocks checkout | Blank name validation, inline alert, cart preservation, submission unblocked after fix | 3 / 3 (100%) | 4.6s |
| **TC-03** | `@regression` | Quantity change updates the exact total | Stepper increments, decrements, item removals, exact integer total assertions | 3 / 3 (100%) | 3.9s |
| **TC-04** | `@smoke` `@regression` | Valid coupon DUO10 changes total correctly | 10% discount application, status badge, updated total match | 3 / 3 (100%) | 3.3s |
| **TC-05** | `@regression` | Invalid coupon shows "Coupon is invalid" | Unrecognized code rejected, error message shown, order total unaffected | 3 / 3 (100%) | 2.5s |
| **TC-06** | `@regression` | Coupon cap on a large cart | Order subtotal ₹12,495 discount capped at ₹500 (total ₹11,995) | 3 / 3 (100%) | 5.6s |
| **TC-07** | `@regression` | Remove coupon restores total | Removing applied coupon restores original subtotal | 3 / 3 (100%) | 4.4s |
| **TC-08** | `@smoke` `@regression` | Address validation moves focus and rejects whitespace | Blank & whitespace name/street rejected, focus shifts to invalid field | 3 / 3 (100%) | 4.3s |
| **TC-09** | `@regression` | Save address then Edit restores inputs with values | Address toggles to saved card, Edit restores inputs with exact values | 3 / 3 (100%) | 1.6s |
| **TC-10** | `@smoke` `@regression` | Payment method switching and submission | Switching between Card / UPI / Wallet preserves form state and submits | 3 / 3 (100%) | 2.8s |
| **TC-11** | `@regression` | Double-click and Enter-key spam yields exactly 1 confirmation | Concurrency lock yields 1 confirmation and 1 `[checkout] order submitted` console log | 3 / 3 (100%) | 3.6s |
| **TC-12** | `@regression` | Empty cart blocked with correct alert and focus | Submitting empty cart blocked with `#cart-error` alert and focused | 3 / 3 (100%) | 3.3s |
| **TC-13** | `@regression` | Quantity input sanitisation | Reversion on `0`, `-5`, `'abc'`; clamping on `150` $\to$ `99` | 3 / 3 (100%) | 2.8s |
| **TC-14** | `@smoke` `@regression` | "Start new order" fully resets | Full application reset restores initial empty cart and clears confirmation | 3 / 3 (100%) | 3.8s |
| **TC-15** | `@regression` | Reload loses all state (ephemeral by design) | Browser reload clears all entered data and applied coupons | 3 / 3 (100%) | 2.9s |

#### Real Playwright Execution Log
```text
Running 45 tests using 8 workers

  ok  1 [chromium] › tests/e2e/checkout.spec.ts:11:3 › TC-01 @smoke @regression (7.6s)
  ok  2 [chromium] › tests/e2e/checkout.spec.ts:47:3 › TC-02 @regression (8.8s)
  ok  3 [chromium] › tests/e2e/checkout.spec.ts:84:3 › TC-03 @regression (4.8s)
  ok  4 [chromium] › tests/e2e/checkout.spec.ts:119:3 › TC-04 @smoke @regression (4.3s)
  ok  5 [chromium] › tests/e2e/checkout.spec.ts:137:3 › TC-05 @regression (4.8s)
  ok  6 [chromium] › tests/e2e/checkout.spec.ts:153:3 › TC-06 @regression (7.5s)
  ok  7 [chromium] › tests/e2e/checkout.spec.ts:171:3 › TC-07 @regression (7.4s)
  ok  8 [chromium] › tests/e2e/checkout.spec.ts:190:3 › TC-08 @smoke @regression (7.2s)
  ok  9 [chromium] › tests/e2e/checkout.spec.ts:227:3 › TC-09 @regression (3.2s)
  ok 10 [chromium] › tests/e2e/checkout.spec.ts:251:3 › TC-10 @smoke @regression (3.8s)
  ok 11 [chromium] › tests/e2e/checkout.spec.ts:279:3 › TC-11 @regression (5.8s)
  ok 12 [chromium] › tests/e2e/checkout.spec.ts:304:3 › TC-12 @regression (5.4s)
  ok 13 [chromium] › tests/e2e/checkout.spec.ts:326:3 › TC-13 @regression (5.4s)
  ok 14 [chromium] › tests/e2e/checkout.spec.ts:360:3 › TC-14 @smoke @regression (5.4s)
  ok 15 [chromium] › tests/e2e/checkout.spec.ts:384:3 › TC-15 @regression (5.4s)
  ... (30 repeated iterations across 8 workers) ...

  45 passed (48.2s)
```

---

## 3. Fast-Check Property Test Verification

Property tests in `src/domain/properties.test.ts` executed **500 arbitrary trials** verifying pure mathematical invariants:
1. **Integer Total Property**: For all random cart distributions and valid coupons, `orderTotalCents` always evaluates to an exact integer.
2. **Non-Negative Grand Total**: Order total is bounded below by 0 (`total >= 0`) across any discount/item combination.
3. **Coupon Bounds Invariant**: The discount amount never exceeds the subtotal, and never exceeds 50,000 cents (₹500).
4. **Order Total Arithmetic Balance**: $\text{Total} \equiv \max(0, \text{Subtotal} - \text{Discount} + \text{Tax} + \text{Shipping})$ across 100 random subtotal values.
5. **Quantity Sanitisation Invariant**: `sanitizeQuantity(raw, fallback)` produces an integer in $[1, 99]$ for every arbitrary JS value (strings, negative numbers, floats, objects, arrays, symbols, null/undefined).

---

## 4. Continuous Integration Pipeline Link

- **Workflow File**: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)
- **CI Dashboard**: [GitHub Actions Runs](https://github.com/Keshav8605/checkout_page/actions/workflows/ci.yml)
- **Artifacts Retained in CI**:
  1. `coverage-report`: Full HTML V8 coverage report.
  2. `playwright-report-<browser>`: Interactive Playwright HTML report.
  3. `playwright-traces-<browser>`: Network, DOM, and action traces captured on first retry.
