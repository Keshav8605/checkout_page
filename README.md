# Orderly: a small checkout I built to break, then test properly

[![CI](https://github.com/Keshav8605/checkout_page/actions/workflows/ci.yml/badge.svg)](https://github.com/Keshav8605/checkout_page/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/badge/Coverage-98.69%25-brightgreen.svg)](docs/TEST_RESULTS.md)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](package.json)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg)](package.json)
[![Playwright](https://img.shields.io/badge/Playwright-1.49-green.svg)](playwright.config.ts)

> A single-page checkout (cart, coupon, address, payment, confirmation) built with React, TypeScript and Vite. The app is small on purpose. The real project is the testing around it.

**[Demo video](https://youtu.be/UQmw3xUqrUo)** · **[Test plan](docs/TEST_PLAN.md)** · **[Test results](docs/TEST_RESULTS.md)** · **[Traceability matrix](docs/TRACEABILITY.md)** · **[Bug reports](docs/BUG_REPORTS.md)**

---

![Orderly Storefront & Checkout Interface](evidence/orderly-ui.jpg)

*Desktop storefront and checkout view: product catalog, live order summary, faded empty-cart coupon controls, and shipping address form.*

![Orderly Order Confirmation](evidence/happy-path.png)

*Order confirmed view: customer name, formatted INR total, Crockford-subset reference code (`ORD-XXXXXXXX`), estimated delivery date, and "Start new order" reset action.*

---

## Why I made this

I'm aiming for an SDET role, and I wanted something I could show instead of just talk about. A checkout page felt like the right target: it handles money, it has rules (coupons, validation, quantity limits), and a single bug like a double charge costs real trust.

So I built a small store, wrote down what "correct" means, and then tried to prove it correct and to break it. This repo is both halves of that.

---

## What the app does

- **Catalog:** Wireless Headphones (₹2,499) and Smart Watch (₹3,499), added to the cart in one click.
- **Cart:** quantity stepper and typed input (clamped to 1–99), per-line remove, clear cart.
- **Coupon `DUO10`:** 10% off, capped at ₹500. Blocked when cart is empty. Invalid codes show "Coupon is invalid" and change nothing.
- **Address:** name and street are required. Errors are shown inline and focus jumps to the first problem field. A saved address shows as a summary with an Edit button.
- **Order summary:** subtotal, shipping, tax, discount and total, updated live. Pay with Card, UPI or Wallet.
- **Confirmation:** order reference like `ORD-9K4P7M2X`, total paid, delivery estimate, and a "Start new order" reset.

---

## Decisions I made (and why)

**Money is stored as integer cents.** ₹2,499 is `249900`, never `2499.0`. Formatting happens only when something is drawn on screen. This removes floating-point drift (the classic `0.1 + 0.2` problem) from every total.

**One reducer drives the whole flow.** State moves `editing → submitting → confirmed` through a pure `useReducer`. That makes behaviour predictable and easy to unit test, because the same input always gives the same state.

**Duplicate orders are blocked in three places.** A disabled button covers the UI. A synchronous `useRef` lock covers fast clicks and Enter spam. A reducer guard rejects `SUBMIT_STARTED` unless the status is `editing`. If one layer fails, the others still hold.

**Order references are random but readable.** Format `ORD-` plus 8 characters from `crypto.getRandomValues`, with confusing characters (`0`, `O`, `1`, `I`) removed. They're generated in the submit handler so React 18 StrictMode can't create two.

**A testing seam, not test-only hacks.** Each valid order logs exactly one `console.info('[checkout] order submitted', reference)`. My browser tests read this line to confirm how many orders were really submitted.

**No storage at all.** No localStorage, sessionStorage or cookies. Every reload starts clean, on purpose.

---

## How I tested it

| Layer | Tool | What it covers | Size |
|-------|------|----------------|------|
| **Unit** | Vitest | cart maths, money formatting, validation, reducer transitions, order reference format | 57 tests (98.69% lines, 96.59% branches) |
| **Property** | fast-check | non-negative total, discount cap $\le$ ₹500, math invariant, arbitrary input $[1, 99]$ clamp | 5 suites (500 runs) |
| **End to end** | Playwright | successful checkout, coupon logic & caps, address validation/focus, payment switching, idempotency, resets | 15 scenarios (45/45 runs across 3 repeats) |

Details are in [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md) and [`docs/TEST_RESULTS.md`](docs/TEST_RESULTS.md).

### Tests I'm proudest of

- **No data loss on errors:** submit with a blank name, check the error appears and zero orders are submitted, then confirm the cart items, quantities and typed text are all still there.
- **Exact totals while editing the cart:** change quantities and remove an item, and check every line total and the order total to the rupee after each step.
- **Re-entrancy guard:** a unit test proves the reducer ignores a second `SUBMIT_STARTED` while an order is already submitting.
- **Double-click and Enter spam idempotency:** rapid double-clicks on Place Order yield exactly one confirmation and exactly one `[checkout] order submitted` console log seam.
- **Property testing invariants:** fast-check fuzzing proves `sanitizeQuantity` never throws or produces an invalid quantity outside $[1, 99]$ across any arbitrary JS input (including non-primitive objects).

---

## Run it yourself

```bash
git clone https://github.com/Keshav8605/checkout_page.git
cd checkout_page
npm install
npx playwright install chromium
npm run dev            # app at http://localhost:5173
```

```bash
npm test               # unit & property tests with V8 coverage (Vitest)
npm run test:smoke     # smoke tests only (@smoke tagged)
npx playwright test    # full end-to-end suite (Playwright)
npm run test:all       # entire suite (Vitest + Playwright)
npx playwright show-report
```

---

## Project layout

```
src/
  domain/        pure logic: cart, money, validation, reducer, reference (unit & property tested)
  components/    Navbar, ProductList, Cart, CartLine, CheckoutForm
  App.tsx        layout, submit lock, confirmation screen
tests/e2e/       Playwright specs, page objects (CartPage, CheckoutFormPage, ConfirmationPage), fixtures
docs/            spec, audit, test plan, traceability matrix, bug reports, test results
.github/         GitHub Actions CI workflow (push, PR, nightly cross-browser matrix)
```

---

## What I'd do next

- Add a mock order API so I can test server errors, timeouts and retries with `Idempotency-Key` headers.
- Extend browser coverage: we run Chromium on PRs and full matrix (Chromium, Firefox, WebKit) nightly in GitHub Actions.
- Add automated accessibility regression tests via `@axe-core/playwright`.
- Add visual regression testing for pixel snapshot diffing on mobile and desktop viewports.

---

## About me

I'm Keshav Garg, a third-year B.Tech CSE student at IIIT Bhopal, looking for an SDET internship. I like finding the case nobody thought of. If you'd like to talk through any decision here, I'd enjoy that.

🐙 [github.com/Keshav8605](https://github.com/Keshav8605)
