import { describe, it, expect } from 'vitest';
import {
  lineTotalCents,
  orderTotalCents,
  cartLines,
  isCartEmpty,
  sanitizeQuantity,
  clampQuantity,
  calculateCouponDiscount,
} from './cart';
import { PRODUCTS_BY_ID } from './products';

describe('cart domain module', () => {
  it('calculates line total: 3 x Wireless Headphones (249900¢) = 749700 cents', () => {
    const total = lineTotalCents('headphones', 3);
    expect(total).toBe(749700);
  });

  it('calculates order total: Headphones x1 + Smart Watch x1 = 599800 cents (no float drift)', () => {
    const total = orderTotalCents({ headphones: 1, smartwatch: 1 });
    expect(total).toBe(599800);
  });

  it('calculates coupon discount according to spec: min(round-half-up(subtotal*10%), 50000 cents)', () => {
    // 599800 cents * 10% = 59980 -> capped at 50000 cents (₹500.00)
    expect(calculateCouponDiscount(599800, 'DUO10')).toBe(50000);
    // 249900 cents * 10% = 24990 -> under cap
    expect(calculateCouponDiscount(249900, 'DUO10')).toBe(24990);
    // Round half up on fractions: 249915 cents * 10% = 24991.5 -> 24992
    expect(calculateCouponDiscount(249915, 'DUO10')).toBe(24992);
    // Zero subtotal
    expect(calculateCouponDiscount(0, 'DUO10')).toBe(0);
    // Unapplied or invalid coupon gives 0
    expect(calculateCouponDiscount(599800, null)).toBe(0);
    expect(calculateCouponDiscount(599800, 'INVALID')).toBe(0);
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
