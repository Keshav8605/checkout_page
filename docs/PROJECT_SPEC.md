# Mini Checkout: Project Spec (source of truth)

## Goal
Single-page checkout + browser tests. No backend, DB, payments, or external services.
Plain UI is fine. Correctness, testability, and reproducible evidence matter most.

## Stack
React + TypeScript + Vite, plain CSS, Vitest (unit), Playwright (E2E, Chromium).
State: useReducer + pure domain modules. No state library.
NO localStorage/sessionStorage/cookies: every page load is a clean state.

## Products (synthetic, fixed)
- id "notebook", name "Notebook", 1999 cents
- id "mug",      name "Mug",       749 cents
Currency USD via Intl.NumberFormat('en-US', {style:'currency', currency:'USD'}), e.g. "$19.99".

## Business rules
- Money is integer cents everywhere. Format only at display time.
- Quantity is an integer 1..99. Adding an item already in the cart increments its quantity.
  Decrease is disabled at 1 (use Remove). Typed quantity is sanitised: empty/non-numeric/<1 is
  ignored (reverts to last valid value), >99 clamps to 99.
- Line total = price x qty. Order total = sum of line totals. Both are DERIVED by pure
  selectors and never stored in state.
- Required field "Full name": trimmed, non-empty (whitespace-only is invalid), max 80 chars.
- Place Order: validate first. If invalid, show messages, keep ALL entered data and cart, and do not
  submit. If valid, go to "submitting" (about 600 ms simulated processing, controls disabled),
  then "confirmed".
- Exactly one order per checkout session. Duplicate submits are ignored via THREE layers:
  disabled button, synchronous useRef lock, and a reducer guard.
- Order reference is generated in the submit HANDLER (never in the reducer, to stay StrictMode-safe).
  Format: ORD- + 8 chars from "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" using crypto.getRandomValues.
- On every real submission call console.info("[checkout] order submitted", reference) exactly once.
  (Testing seam: lets tests and manual testers count orders.)
- After confirmation: show the confirmation panel with a "Start new order" button that resets
  everything. Cart and form are no longer editable.

## State model
type Status = "editing" | "submitting" | "confirmed"
State = { items: Record<ProductId, number>; name: string;
          errors: { cart?: string; name?: string }; status: Status;
          order: { reference: string; name: string; lines: Line[]; totalCents: number } | null }
Actions: ADD_ITEM, REMOVE_ITEM, SET_QUANTITY, SET_NAME, SHOW_ERRORS, SUBMIT_STARTED,
         ORDER_CONFIRMED(reference), RESET
The reducer is pure and deterministic. SUBMIT_STARTED only works from "editing";
ORDER_CONFIRMED only from "submitting". A field's error clears when that field becomes valid.

## Exact copy (tests depend on these strings, so do not paraphrase)
- H1: "Mini Store Checkout"
- Empty-cart info (informational, NOT an error): "No items yet. Add a product to get started."
- Empty-cart validation error: "Your cart is empty. Add at least one item before placing your order."
- Name validation error: "Please enter your name."
- Processing status text: "Processing your order..."
- Confirmation heading (h2): "Order confirmed"
- Confirmation body: "Thank you, {name}." and "Order reference: {REF}" and "Total: {total}"
Each message appears exactly ONCE in the DOM at any time (avoids ambiguous locators).

## UI / test contract (accessible names)
- Add buttons: "Add Notebook to cart", "Add Mug to cart"
- Cart line container: data-testid="cart-line-{id}"
- Quantity input: label "Quantity of {Name}"; buttons "Increase quantity of {Name}",
  "Decrease quantity of {Name}", "Remove {Name}"
- Line total: data-testid="line-total-{id}"
- Order total: data-testid="order-total" (shows "$0.00" when empty)
- Name field: <label>"Full name"</label>; error is role="alert", linked via aria-describedby;
  input has aria-invalid when invalid
- Cart error is role="alert", placed right above the Place Order button
- Place Order button: accessible name always "Place Order" (do not change the label while submitting;
  use disabled + the separate role="status" text instead)
- Form is a real <form noValidate> so the Enter key submits through the same handler
- Confirmation: <section data-testid="order-confirmation" aria-labelledby=heading>;
  reference in data-testid="order-reference"
