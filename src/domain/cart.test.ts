import { describe, it, expect } from 'vitest';
import {
  lineTotalCents,
  orderTotalCents,
  cartLines,
  isCartEmpty,
  sanitizeQuantity,
  clampQuantity,
} from './cart';

describe('cart domain module', () => {
  it('calculates line total: 3 x Notebook = 5997 cents', () => {
    const total = lineTotalCents('notebook', 3);
    expect(total).toBe(5997);
  });

  it('calculates order total: Notebook x3 + Mug x2 = 7495 cents (no float drift)', () => {
    const total = orderTotalCents({ notebook: 3, mug: 2 });
    expect(total).toBe(7495);
  });

  it('checks if cart is empty', () => {
    expect(isCartEmpty({})).toBe(true);
    expect(isCartEmpty({ notebook: 0, mug: 0 })).toBe(true);
    expect(isCartEmpty({ notebook: 1 })).toBe(false);
    expect(isCartEmpty({ mug: 2 })).toBe(false);
  });

  it('builds cartLines properly for items in cart', () => {
    const lines = cartLines({ notebook: 3, mug: 2 });
    expect(lines).toHaveLength(2);
    expect(lines[0]).toEqual({
      product: { id: 'notebook', name: 'Notebook', priceCents: 1999 },
      quantity: 3,
      lineTotalCents: 5997,
    });
    expect(lines[1]).toEqual({
      product: { id: 'mug', name: 'Mug', priceCents: 749 },
      quantity: 2,
      lineTotalCents: 1498,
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
