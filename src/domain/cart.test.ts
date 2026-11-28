import { describe, it, expect } from 'vitest';
import {
  lineTotalCents,
  orderTotalCents,
  cartLines,
  isCartEmpty,
  sanitizeQuantity,
  clampQuantity,
  calculateCouponDiscount,
  calculateShippingCents,
  calculateTaxCents,
  calculateGrandTotalCents,
} from './cart';
import { PRODUCTS_BY_ID, AnyProductId } from './products';

describe('cart domain module', () => {
  it('calculates line total: 3 x Wireless Headphones (249900¢) = 749700 cents', () => {
    const total = lineTotalCents('headphones', 3);
    expect(total).toBe(749700);
  });

  it('lineTotalCents returns 0 for non-existent product id', () => {
    const total = lineTotalCents('nonexistent' as unknown as AnyProductId, 3);
    expect(total).toBe(0);
  });

  it('calculates order total: Headphones x1 + Smart Watch x1 = 599800 cents (no float drift)', () => {
    const total = orderTotalCents({ headphones: 1, smartwatch: 1 });
    expect(total).toBe(599800);
  });

  describe('coupon calculation and rounding per spec', () => {
    it('applies 10% discount for valid DUO10', () => {
      // 249900 cents * 10% = 24990 cents
      expect(calculateCouponDiscount(249900, 'DUO10')).toBe(24990);
    });

    it('handles case-insensitivity and leading/trailing whitespace', () => {
      expect(calculateCouponDiscount(249900, 'duo10')).toBe(24990);
      expect(calculateCouponDiscount(249900, '  DUO10  ')).toBe(24990);
      expect(calculateCouponDiscount(249900, '  duo10\t')).toBe(24990);
      expect(calculateCouponDiscount(249900, 'Duo10')).toBe(24990);
    });

    it('returns 0 for invalid, unapplied, empty, or null coupon codes', () => {
      expect(calculateCouponDiscount(599800, null)).toBe(0);
      expect(calculateCouponDiscount(599800, undefined)).toBe(0);
      expect(calculateCouponDiscount(599800, '')).toBe(0);
      expect(calculateCouponDiscount(599800, '   ')).toBe(0);
      expect(calculateCouponDiscount(599800, 'INVALID')).toBe(0);
      expect(calculateCouponDiscount(599800, 'DUO20')).toBe(0);
    });

    it('returns 0 for empty cart (0 subtotal)', () => {
      expect(calculateCouponDiscount(0, 'DUO10')).toBe(0);
      expect(calculateCouponDiscount(-100, 'DUO10')).toBe(0);
    });

    it('calculates coupon below cap (e.g. ₹2,499 subtotal)', () => {
      expect(calculateCouponDiscount(249900, 'DUO10')).toBe(24990);
    });

    it('calculates coupon at EXACTLY the boundary subtotal (500000 cents = ₹5,000)', () => {
      // 500,000 cents * 10% = 50,000 cents (exactly at the 50000 cents cap)
      expect(calculateCouponDiscount(500000, 'DUO10')).toBe(50000);
    });

    it('caps coupon at 50000 cents when subtotal is above cap', () => {
      // 599800 cents * 10% = 59980 cents -> capped at 50000 cents
      expect(calculateCouponDiscount(599800, 'DUO10')).toBe(50000);
    });

    it('caps coupon at 50000 cents when subtotal is far above cap', () => {
      // 10,000,000 cents (₹100,000) * 10% = 1,000,000 cents -> capped at 50000 cents
      expect(calculateCouponDiscount(10000000, 'DUO10')).toBe(50000);
    });

    it('performs round-half-up on fractional cent discounts', () => {
      // 249915 cents * 10% = 24991.5 cents -> 24992 cents
      expect(calculateCouponDiscount(249915, 'DUO10')).toBe(24992);
      // 249914 cents * 10% = 24991.4 cents -> 24991 cents
      expect(calculateCouponDiscount(249914, 'DUO10')).toBe(24991);
    });
  });

  describe('shipping rule', () => {
    it('returns 0 cents (free shipping) for all orders', () => {
      expect(calculateShippingCents()).toBe(0);
      expect(calculateShippingCents(0)).toBe(0);
      expect(calculateShippingCents(599800)).toBe(0);
      expect(calculateShippingCents(10000000)).toBe(0);
    });
  });

  describe('tax calculation', () => {
    it('returns 0 cents tax under default 0% tax rate (tax-inclusive)', () => {
      expect(calculateTaxCents(599800, 50000)).toBe(0);
      expect(calculateTaxCents(599800, 50000, 0)).toBe(0);
    });

    it('calculates tax on post-discount subtotal when custom tax rate is provided', () => {
      // Subtotal 100,000, discount 10,000 -> taxable base 90,000. Tax rate 18% (0.18) -> 16,200 cents.
      expect(calculateTaxCents(100000, 10000, 0.18)).toBe(16200);
      // Negative taxable base clamped to 0
      expect(calculateTaxCents(10000, 20000, 0.18)).toBe(0);
    });
  });

  describe('grand total calculation', () => {
    it('calculates grand total: subtotal - discount + shipping + tax', () => {
      const subtotal = 599800;
      const discount = 50000;
      const shipping = 0;
      const tax = 0;
      expect(calculateGrandTotalCents(subtotal, discount, shipping, tax)).toBe(549800);
    });

    it('clamps grand total at minimum 0 if discount exceeds subtotal', () => {
      expect(calculateGrandTotalCents(10000, 20000, 0, 0)).toBe(0);
    });
  });

  it('checks if cart is empty', () => {
    expect(isCartEmpty({})).toBe(true);
    expect(isCartEmpty({ headphones: 0, smartwatch: 0 })).toBe(true);
    expect(isCartEmpty({ headphones: 1 })).toBe(false);
    expect(isCartEmpty({ smartwatch: 2 })).toBe(false);
  });

  it('builds cartLines properly for items in cart', () => {
    const lines = cartLines({ headphones: 1, smartwatch: 1 });
    expect(lines).toHaveLength(2);
    expect(lines[0]).toEqual({
      product: PRODUCTS_BY_ID.headphones,
      quantity: 1,
      lineTotalCents: 249900,
    });
    expect(lines[1]).toEqual({
      product: PRODUCTS_BY_ID.smartwatch,
      quantity: 1,
      lineTotalCents: 349900,
    });
  });

  describe('quantity sanitisation and clamping', () => {
    it('sanitises 0, -1, NaN, 100, 3.7 with default fallback (1)', () => {
      expect(sanitizeQuantity(0)).toBe(1);
      expect(sanitizeQuantity(-1)).toBe(1);
      expect(sanitizeQuantity(NaN)).toBe(1);
      expect(sanitizeQuantity(100)).toBe(99);
      expect(sanitizeQuantity(3.7)).toBe(3);
    });

    it('reverts to last valid value when raw input is invalid (<1, empty, NaN)', () => {
      expect(sanitizeQuantity(0, 5)).toBe(5);
      expect(sanitizeQuantity(-10, 4)).toBe(4);
      expect(sanitizeQuantity('invalid', 7)).toBe(7);
      expect(sanitizeQuantity(NaN, 6)).toBe(6);
      expect(sanitizeQuantity(100, 5)).toBe(99);
      expect(sanitizeQuantity(3.7, 5)).toBe(3);
    });

    it('clampQuantity helper works identically', () => {
      expect(clampQuantity(0, 2)).toBe(2);
      expect(clampQuantity(150)).toBe(99);
      expect(clampQuantity(4.9)).toBe(4);
    });
  });
});
