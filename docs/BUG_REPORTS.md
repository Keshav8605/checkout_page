# Orderly: Quality Defect Log & Bug Reports

**Project**: Orderly Single-Page Checkout  
**Specification**: [`docs/PROJECT_SPEC.md`](PROJECT_SPEC.md)  
**Tracking Period**: Development, Refactoring & Test Automation Phases  

---

## 1. Defect Summary Register

| Bug ID | Title | Severity | Impacted Component | Root Cause | Status | Fix Commit |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: |
| **BUG-001** | Whole Rupee Scaling & USD Formatting Inconsistency in Catalog and Money Module | **High** | `products.ts`, `money.ts` | `priceCents` stored whole rupees (2499, 3499) rather than integer cents/paise (249900, 349900); `formatCents` only handled USD. | Resolved | [`ef6b75d`](https://github.com/Keshav8605/checkout_page/commit/ef6b75d) |
| **BUG-002** | Redundant "Remove" Button Rendered on Applied Coupon Card | **Medium** | `CheckoutForm.tsx` | Available coupon card rendered both `Applied ✓` and a red `Remove` button simultaneously inside the card body. | Resolved | [`a3394d0`](https://github.com/Keshav8605/checkout_page/commit/a3394d0) |
| **BUG-003** | Blank Name and Address Submission Bypassed Validation on Save Address | **High** | `CheckoutForm.tsx` | Clicking "Save address" with empty/whitespace fields proceeded to saved view without enforcing required validation. | Resolved | [`a3394d0`](https://github.com/Keshav8605/checkout_page/commit/a3394d0) |
| **BUG-004** | Fast-Check Property Failure: `TypeError` in `sanitizeQuantity` on Non-Primitive Objects | **High** | `cart.ts` | Converting arbitrary objects via `Number(raw)` threw `TypeError: Cannot convert object to primitive value` when object had non-callable `toString`. | Resolved | [`27f0629`](https://github.com/Keshav8605/checkout_page/commit/27f0629) |
| **BUG-005** | HTML5 `<input type="number">` Rejection in E2E Automation for Non-Numeric Input | **Medium** | `CartPage.ts` | Playwright's `locator.fill('abc')` threw DOM rejection on native number inputs. | Resolved | [`a3394d0`](https://github.com/Keshav8605/checkout_page/commit/a3394d0) |
| **BUG-006** | Focus Race Condition on Empty Cart Error Alert (`#cart-error`) | **High** | `CheckoutForm.tsx` | `requestAnimationFrame` attempted to focus `cartErrorRef.current` before React re-rendered the alert DOM node. | Resolved | [`a3394d0`](https://github.com/Keshav8605/checkout_page/commit/a3394d0) |

---

## 2. Detailed Bug Reports

---

### BUG-001: Whole Rupee Scaling & USD Formatting Inconsistency

- **Severity**: **High**
- **Status**: **Resolved & Verified**
- **Component**: `src/domain/products.ts`, `src/domain/money.ts`, `src/domain/products.test.ts`, `src/domain/money.test.ts`
- **Test Case Ref**: `UT-01`, `UT-02`, `TC-01`, `TC-03`
- **Fix Commit**: [`ef6b75d`](https://github.com/Keshav8605/checkout_page/commit/ef6b75d)

#### Steps to Reproduce
1. Inspect `src/domain/products.ts` for product definitions.
2. Observe `priceCents: 2499` for Wireless Headphones and `priceCents: 3499` for Smart Watch.
3. Call `formatCents(2499)` in `src/domain/money.ts`.
4. Run `npm test`.

#### Expected Result
- Per `docs/PROJECT_SPEC.md`, money is represented in integer cents (paise) where 1 INR = 100 cents.
- Wireless Headphones (₹2,499) must be stored as `249900` cents; Smart Watch (₹3,499) as `349900` cents.
- `formatCents` formats INR with `en-IN` formatting (`₹2,499`, `₹3,499`, `₹0`).

#### Actual Result
- Products were stored as whole rupees (`2499`, `3499`).
- `formatCents` formatted exclusively in USD (`$24.99`, `$0.00`).
- `formatProductPrice` bypassed standard cents division and multiplied by quantity.
- Unit tests asserted legacy Notebook ($19.99) and Mug ($7.49).

#### Root Cause
Legacy code from an initial USD prototype was partially refactored for the UI display, leaving the domain layer using whole rupees in a variable named `priceCents`.

#### Fix Applied
- Updated `products.ts` so `headphones` is `249900` cents and `smartwatch` is `349900` cents.
- Refactored `formatCents` to divide integer cents by 100 and format via `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`.
- Updated `products.test.ts` and `money.test.ts` to test INR values and Indian numbering grouping.

---

### BUG-002: Redundant "Remove" Button Rendered on Applied Coupon Card

- **Severity**: **Medium**
- **Status**: **Resolved & Verified**
- **Component**: `src/components/CheckoutForm.tsx`
- **Test Case Ref**: `TC-04`, UI Review
- **Fix Commit**: [`a3394d0`](https://github.com/Keshav8605/checkout_page/commit/a3394d0)

#### Steps to Reproduce
1. Open checkout app with items in cart.
2. Click "View all available coupons".
3. Click "Apply" on the `DUO10` coupon card.
4. Observe the available coupon card.

#### Expected Result
The card shows coupon details and a green badge `Applied ✓`. Removal of the coupon is managed via the main coupon status row.

#### Actual Result
The card rendered both `Applied ✓` and an additional red `Remove` button directly inside the card header, creating conflicting removal paths and UI clutter.

#### Root Cause
`CheckoutForm.tsx` retained a secondary remove button inside the card header template.

#### Fix Applied
Removed the redundant `Remove` button from the coupon card header in `CheckoutForm.tsx`, displaying only the clean `Applied ✓` indicator when active.

---

### BUG-003: Blank Name and Address Submission Bypassed Validation on Save Address

- **Severity**: **High**
- **Status**: **Resolved & Verified**
- **Component**: `src/components/CheckoutForm.tsx`, `src/domain/validation.ts`
- **Test Case Ref**: `TC-08`, `TC-09`
- **Fix Commit**: [`a3394d0`](https://github.com/Keshav8605/checkout_page/commit/a3394d0)

#### Steps to Reproduce
1. Open checkout app with blank name and blank address fields.
2. Click "Save address" button.
3. Observe address section.

#### Expected Result
- Save action is blocked.
- Inline validation alert `"Please enter your name."` is displayed.
- Focus shifts automatically to the "Full name" input.
- Address section remains in edit mode with inputs visible.

#### Actual Result
- Address card switched to saved state showing `"Shipping to: Valued Customer"`.
- User could not enter street address without clicking Edit.

#### Root Cause
`handleSaveAddress` lacked strict input validation and defaulted empty names to placeholder values.

#### Fix Applied
Added strict checks:
- Verify `name.trim()` is non-empty; if empty, display `"Please enter your name."` and focus `nameInputRef`.
- Verify `validateStreetAddress(streetAddress)` is valid; if empty/whitespace, display `"Street address is required."` and focus `streetInputRef`.
- Block transition to `isAddressSaved(true)` unless both inputs pass validation.

---

### BUG-004: Fast-Check Property Failure: `TypeError` in `sanitizeQuantity`

- **Severity**: **High**
- **Status**: **Resolved & Verified**
- **Component**: `src/domain/cart.ts`
- **Test Case Ref**: `properties.test.ts` (Property 5)
- **Fix Commit**: [`27f0629`](https://github.com/Keshav8605/checkout_page/commit/27f0629)

#### Steps to Reproduce
1. Run property-based tests with `fast-check`:
   ```ts
   fc.assert(fc.property(fc.anything(), (raw) => {
     const qty = sanitizeQuantity(raw, 1);
     return Number.isInteger(qty) && qty >= 1 && qty <= 99;
   }));
   ```
2. Feed an object without primitive conversion (e.g. `Object.create(null)` or `{ toString: 0 }`).

#### Expected Result
`sanitizeQuantity` gracefully catches conversion errors and falls back to `lastValidQty` (defaulting to 1 within $[1, 99]$).

#### Actual Result
`Number(raw)` threw `TypeError: Cannot convert object to primitive value`, crashing the function execution.

#### Root Cause
Direct primitive coercion `Number(raw)` without a `try ... catch` block around exotic objects.

#### Fix Applied
Wrapped the numeric extraction in a `try ... catch` block:
```ts
let num: number;
try {
  num = Number(raw);
} catch {
  return clamp(lastValidQty);
}
```

---

### BUG-005: HTML5 `<input type="number">` Rejection in E2E Automation

- **Severity**: **Medium**
- **Status**: **Resolved & Verified**
- **Component**: `tests/e2e/pages/CartPage.ts`
- **Test Case Ref**: `TC-13`
- **Fix Commit**: [`a3394d0`](https://github.com/Keshav8605/checkout_page/commit/a3394d0)

#### Steps to Reproduce
1. In Playwright, invoke `cartPage.setQuantity('Wireless Headphones', 'abc')`.
2. Playwright executes `await input.fill('abc')` on `<input type="number">`.

#### Expected Result
Automation enters the non-numeric string to verify client-side input sanitisation.

#### Actual Result
Playwright threw: `Error: locator.fill: Error: Cannot type text into input[type=number]`.

#### Root Cause
Playwright's `.fill()` checks HTML5 input types and strictly forbids passing non-numeric characters into native number inputs.

#### Fix Applied
Updated `CartPage.setQuantity` to distinguish numeric strings from non-numeric text:
```ts
if (/^-?\d+(\.\d+)?$/.test(str)) {
  await input.fill(str);
} else {
  await input.focus();
  await input.pressSequentially(str);
}
```
Non-numeric keys are simulated via `pressSequentially`, allowing the browser to process keystrokes naturally while Playwright completes without throwing.

---

### BUG-006: Focus Race Condition on Empty Cart Error Alert

- **Severity**: **High**
- **Status**: **Resolved & Verified**
- **Component**: `src/components/CheckoutForm.tsx`
- **Test Case Ref**: `TC-12`
- **Fix Commit**: [`a3394d0`](https://github.com/Keshav8605/checkout_page/commit/a3394d0)

#### Steps to Reproduce
1. Open application with an empty cart.
2. Enter valid buyer name "Asha Verma".
3. Click "Place Order".
4. Assert that the `#cart-error` alert receives keyboard focus.

#### Expected Result
`#cart-error` alert renders with `role="alert"` and immediately receives keyboard focus (`expect(cartError).toBeFocused()`).

#### Actual Result
Focus assertion timed out after 30,000ms. Focus remained on the Place Order button.

#### Root Cause
In `handleSubmit`, `cartErrorRef.current?.focus()` was dispatched inside `requestAnimationFrame` before React's batched re-render had mounted the `<div id="cart-error">` DOM node.

#### Fix Applied
Added a dedicated `useEffect` hook in `CheckoutForm.tsx` that triggers when `errors.cart` updates:
```tsx
useEffect(() => {
  if (errors.cart) {
    cartErrorRef.current?.focus();
  }
}, [errors.cart]);
```
This guarantees focus is applied immediately after the DOM node is rendered and committed by React.
