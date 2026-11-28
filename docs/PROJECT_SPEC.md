# Orderly Mini Store Checkout: Project Spec (Source of Truth)

## Goal
Single-page checkout web application ("Orderly") with browser and unit tests.
Zero external backend, database, payment processors, or external services.
Correctness, determinism, accessibility, and reproducible test evidence matter most.

## Stack
- React 18 + TypeScript + Vite, plain CSS, Vitest (unit tests), Playwright (E2E browser tests in Chromium).
- State: `useReducer` + pure domain modules. No state library.
- Zero client-side persistence: NO `localStorage`, `sessionStorage`, or cookies. Every page load starts in a clean initial state.

## Products (Active Catalog)
- id `"headphones"`, name `"Wireless Headphones"`, `249900` cents (₹2,499), Active noise cancellation · 30h battery.
- id `"smartwatch"`, name `"Smart Watch"`, `349900` cents (₹3,499), Heart-rate & GPS · 7-day battery.

Currency is Indian Rupee (**INR**) formatted via `en-IN` locale (`₹2,499`, `₹3,499`, `₹0`).

*(Legacy identifiers `notebook` and `mug` are retained solely as backwards-compatible aliases).*

## Business & Pricing Rules
1. **Integer Cents Representation**:
   - Money is stored and computed in integer cents (paise) everywhere (1 INR = 100 cents/paise). Format only at display time.
2. **Quantities & Steppers**:
   - Quantity is an integer in the range 1..99. Adding an item already in the cart increments its quantity (clamped to 99).
   - Decrease (`-`) is disabled at quantity 1 (use Remove).
   - Typed quantity is sanitised: empty, non-numeric, or `<1` is ignored (reverts to last valid value); `>99` clamps to 99; decimal inputs are truncated (`Math.floor`).
3. **Line Total & Subtotal**:
   - Line total = `priceCents * quantity`.
   - Subtotal = sum of all active line totals.
   - Both are derived by pure selectors and never stored redundantly in state.
4. **Coupon DUO10 Rule**:
   - Code `DUO10` (case-insensitive) applies a 10% discount capped at ₹500 (50,000 cents):
     $$\text{coupon DUO10} = \min(\text{round-half-up}(\text{subtotal} \times 10\%), 50000\text{ cents})$$
   - Unapplied coupon or any invalid coupon code yields a discount of `0` cents.
   - When the coupon input is empty, the "Apply" button is disabled and visually dimmed (`opacity: 0.35`).
5. **Shipping Rule**:
   - Standard shipping is **Free** (0 cents) on all orders.
6. **Tax Rule**:
   - Tax rate is **0%** (prices in INR are tax-inclusive; the tax summary line displays `₹0`).
   - If a non-zero tax rate is ever applied, it calculates on the post-discount subtotal:
     $$\text{Tax} = \text{round-half-up}((\text{subtotal} - \text{couponDiscount}) \times \text{taxRate})$$
7. **Order Total**:
   - Order total = `max(0, subtotal - couponDiscount + shipping + tax)`.
   - With shipping = 0 and tax = 0, Order Total = `max(0, subtotal - couponDiscount)`.
8. **Required Fields & Address Validation**:
   - "Full name": trimmed, non-empty (whitespace-only is invalid), maximum 80 characters.
   - "Street address": trimmed, non-empty when saving shipping address.
   - Address view toggles between editable form and "Shipping to: [Name], [Address]" summary upon saving, with an "Edit" button to modify.
9. **Submission & Concurrency Guards**:
   - Validate on submit. If invalid, display inline error messages, retain ALL entered data and cart items, and block submission.
   - Exactly one order per checkout session. Duplicate submits are guarded by three simultaneous layers:
     1. UI disabled button.
     2. Synchronous `useRef(false)` lock in the submit handler.
     3. Reducer status guard (`status === 'editing'`).
   - Transition flow: `editing` &rarr; `submitting` (~600 ms simulated delay) &rarr; `confirmed`.
10. **Order Reference & Logging Seam**:
    - Generated in the submit handler (never in reducer, to remain StrictMode safe).
    - Format: `ORD-` + 8 characters from `"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"` using `crypto.getRandomValues`.
    - Exactly one `console.info("[checkout] order submitted", reference)` is called on valid submission.
11. **Order Confirmation & Reset**:
    - Confirmation screen displays order reference, buyer name, total amount, estimated delivery, and a "Start new order" button.
    - "Start new order" dispatches a pure `RESET` action restoring initial state.

## State Model
- `Status = "editing" | "submitting" | "confirmed"`
- `State = { items: CartItems; name: string; errors: ValidationErrors; status: Status; order: OrderConfirmation | null }`
- `Actions = ADD_ITEM | REMOVE_ITEM | SET_QUANTITY | SET_NAME | SHOW_ERRORS | SUBMIT_STARTED | ORDER_CONFIRMED | RESET`
- Pure deterministic reducer. A field's error clears automatically when that field becomes valid.

## Exact Copy
- Cart H1: `"Mini Store Checkout"`
- Empty-cart info: `"No items yet. Add a product to get started."`
- Empty-cart validation error: `"Your cart is empty. Add at least one item before placing your order."`
- Name validation error: `"Please enter your name."`
- Processing status text: `"Processing your order..."`
- Confirmation heading (h2): `"Order confirmed"`
- Confirmation reference prefix: `"Order reference:"`
- Confirmation total prefix: `"Total:"`
- Invalid coupon error: `"Coupon is invalid"`

## UI / Accessibility Contract
- Add buttons: `"Add Wireless Headphones to cart"`, `"Add Smart Watch to cart"`
- Cart line container: `data-testid="cart-line-{id}"`
- Quantity input: label `"Quantity of {Name}"`; buttons `"Increase quantity of {Name}"`, `"Decrease quantity of {Name}"`, `"Remove {Name}"`
- Line total: `data-testid="line-total-{id}"`
- Order total: `data-testid="order-total"` (shows `"₹0"` when empty)
- Name field: `<label>"Full name"</label>`; error is `role="alert"`, linked via `aria-describedby`; input has `aria-invalid` when invalid
- Cart error is `role="alert"`
- Place Order button: accessible name always `"Place Order"`
- Form is `<form noValidate>`
- Confirmation: `<section data-testid="order-confirmation" aria-labelledby="confirmation-heading">`; reference in `data-testid="order-reference"`
