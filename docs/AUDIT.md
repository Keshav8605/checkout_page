# Orderly Repository Inconsistency Audit

Date: 2026-11-28  
Audit Scope: Inconsistencies between `docs/PROJECT_SPEC.md`, UI implementation (`src/components/`, `src/App.tsx`), domain modules (`src/domain/*.ts`), and test suites (`src/domain/*.test.ts`, `tests/e2e/`).

---

## Executive Summary

The application evolved from a legacy synthetic USD checkout selling "Notebook" ($19.99) and "Mug" ($7.49) to an e-commerce checkout ("Orderly") selling **Wireless Headphones** (₹2,499) and **Smart Watch** (₹3,499) in Indian Rupees (INR). However, several domain modules, unit tests, and the specification document retained legacy USD definitions or used inconsistent integer scaling (storing whole rupees in `priceCents` rather than paise/cents).

This document catalogs every mismatch with exact file and line references, followed by the resolution applied to achieve total alignment.

---

## Catalog of Mismatches

### 1. Currency and Product Catalog
- **Location**: `docs/PROJECT_SPEC.md:12-15` vs `src/components/ProductList.tsx:20-47`
- **Spec**: Defines catalog as fixed synthetic products: `notebook` ($19.99 = 1999 cents) and `mug` ($7.49 = 749 cents) in USD via `en-US`.
- **UI / App**: Sells `Wireless Headphones` (₹2,499) and `Smart Watch` (₹3,499) in INR via `en-IN`. The Everyday Essentials section (Notebook/Mug) was removed from the active catalog.
- **Resolution**: Update `PROJECT_SPEC.md` and `src/domain/products.ts` so the primary catalog consists of `headphones` (249900 cents) and `smartwatch` (349900 cents) in INR with `en-IN` formatting.

---

### 2. Money Scaling: Whole Rupee vs Integer Cents (Paise)
- **Location**: `src/domain/products.ts:32,40` vs `src/domain/money.ts:18-24`
- **Spec Rule**: "Money is integer cents everywhere. Format only at display time."
- **Issue**: `DUMMY_PRODUCTS` stored `priceCents: 2499` and `priceCents: 3499`. In `money.ts`, `formatProductPrice` bypassed the standard `cents / 100` division and directly formatted `product.priceCents * quantity` as rupees via `.toLocaleString('en-IN')`. Conversely, USD `formatCents` divided by 100.
- **Resolution**: Unify money representation: 1 INR = 100 cents (paise). Store `headphones` as `249900` cents and `smartwatch` as `349900` cents. Update `formatCents` to divide by 100 and format via `en-IN` (`₹2,499`, `₹3,499`).

---

### 3. Currency Formatting in Domain & Unit Tests
- **Location**: `src/domain/money.ts:3-13` and `src/domain/money.test.ts:5-11`
- **Issue**: `formatCents` formatted exclusively to USD (`$19.99`, `$0.00`, `$7.49`), and `money.test.ts` only asserted USD values. The actual app rendered INR symbols and Indian comma grouping.
- **Resolution**: Refactor `formatCents` in `money.ts` to format INR with `en-IN` formatting:
  - Zero: `₹0`
  - Whole amounts: `₹2,499`, `₹3,499`, `₹5,998`
  - Fractional amounts: `₹2,249.10`
  Update `money.test.ts` to assert INR values.

---

### 4. Product Catalog Unit Tests
- **Location**: `src/domain/products.test.ts:5-25`
- **Issue**: `products.test.ts` asserted `PRODUCTS` had length 2 with `notebook` (1999 cents) and `mug` (749 cents), completely ignoring `headphones` and `smartwatch`.
- **Resolution**: Update `products.test.ts` to assert the real catalog (`headphones` at 249900 cents and `smartwatch` at 349900 cents).

---

### 5. Coupon DUO10 Calculation & Rounding Rule
- **Location**: `src/components/CheckoutForm.tsx:53-55` vs `docs/PROJECT_SPEC.md`
- **Issue**:
  1. `PROJECT_SPEC.md` had no formal specification for coupon discount or rounding.
  2. `CheckoutForm.tsx` implemented inline logic `Math.min(Math.round(totalCents * 0.10), 500)`, hardcoding `500` rupees rather than integer cents (`50000 cents`).
- **Resolution**: Define the formal rule in `PROJECT_SPEC.md`:
  $$\text{coupon DUO10} = \min(\text{round-half-up}(\text{subtotal} \times 10\%), 50000\text{ cents})$$
  Implement as a pure domain function `calculateCouponDiscount(subtotalCents, couponCode)` in `src/domain/cart.ts` and test in `cart.test.ts`.

---

### 6. Tax Rule and Base Specification
- **Location**: `src/components/CheckoutForm.tsx:163-169` vs `docs/PROJECT_SPEC.md`
- **Issue**:
  1. `PROJECT_SPEC.md` contained no rule for taxes.
  2. `CheckoutForm.tsx` rendered hardcoded `<span className="breakdown-value">₹0</span>`.
- **Resolution**: Formalize tax rule in `PROJECT_SPEC.md`:
  - Tax rate is **0%** (prices in INR are tax-inclusive; tax line renders `₹0`).
  - If a non-zero tax rate is ever applied, it calculates on the post-discount subtotal:
    $$\text{Tax} = \text{round-half-up}((\text{subtotal} - \text{couponDiscount}) \times \text{taxRate})$$

---

### 7. Shipping Rule Specification
- **Location**: `src/components/CheckoutForm.tsx:155-161` vs `docs/PROJECT_SPEC.md`
- **Issue**:
  1. `PROJECT_SPEC.md` had no rule for shipping fees.
  2. `CheckoutForm.tsx` rendered hardcoded `<span className="breakdown-value">Free</span>`.
- **Resolution**: Formalize in `PROJECT_SPEC.md` that standard shipping is **Free** (0 cents) on all orders.

---

### 8. Cart and Reducer Unit Tests
- **Location**: `src/domain/cart.test.ts:12-42`, `src/domain/checkoutReducer.test.ts:10-44`, `src/domain/validation.test.ts:29-56`
- **Issue**: Unit tests exercised the cart, reducer, and validator using legacy product IDs (`notebook`, `mug`) and USD cent totals (5997, 7495).
- **Resolution**: Update unit tests to exercise the active catalog (`headphones`, `smartwatch`) and integer cents (249900, 349900, 599800), while preserving backward compatibility.

---

## Summary of Changes

| Target | Description | Status |
| :--- | :--- | :--- |
| `docs/AUDIT.md` | Catalog all mismatches with file and line references | Completed |
| `docs/PROJECT_SPEC.md` | Update catalog, INR currency, tax, shipping, and coupon DUO10 rules | Completed |
| `src/domain/products.ts` | Primary catalog: `headphones` (249900¢), `smartwatch` (349900¢) | Completed |
| `src/domain/products.test.ts` | Test real catalog and getProduct | Completed |
| `src/domain/money.ts` | `formatCents` formats INR with `en-IN` locale; integer cents scaling | Completed |
| `src/domain/money.test.ts` | Verify INR `formatCents` outputs | Completed |
| `src/domain/cart.ts` | Pure `calculateCouponDiscount` function | Completed |
| `src/domain/cart.test.ts` | Test line/order totals in INR cents and coupon calculation | Completed |
| `src/domain/validation.test.ts` | Update to real product ID | Completed |
| `src/domain/checkoutReducer.test.ts` | Update to real product IDs | Completed |
| `src/components/CheckoutForm.tsx` | Use `calculateCouponDiscount` and `formatCents` | Completed |
| `src/components/CartLine.tsx` | Use `formatCents` for line total | Completed |
| `src/components/ProductList.tsx` | Render from primary `PRODUCTS` | Completed |
| `src/App.tsx` | Use `formatCents` for confirmation total | Completed |
