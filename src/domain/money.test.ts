import { describe, it, expect } from 'vitest';
import { formatCents, formatProductPrice } from './money';

describe('money domain module', () => {
  it('formats cents in INR according to spec with Indian number grouping', () => {
    // 0 cents -> ₹0
    expect(formatCents(0)).toBe('₹0');

    // 1 cent -> ₹0.01
    expect(formatCents(1)).toBe('₹0.01');

    // 99 cents -> ₹0.99
    expect(formatCents(99)).toBe('₹0.99');

    // 100 cents -> ₹1
    expect(formatCents(100)).toBe('₹1');

    // 249900 cents -> ₹2,499 (Wireless Headphones)
    expect(formatCents(249900)).toBe('₹2,499');

    // 349900 cents -> ₹3,499 (Smart Watch)
    expect(formatCents(349900)).toBe('₹3,499');

    // 599800 cents -> ₹5,998 (Order subtotal)
    expect(formatCents(599800)).toBe('₹5,998');

    // 50000 cents -> ₹500 (Coupon cap)
    expect(formatCents(50000)).toBe('₹500');

    // 1234567 cents -> ₹12,345.67 (Indian grouping test case)
    expect(formatCents(1234567)).toBe('₹12,345.67');
  });

  it('formatProductPrice formats correctly for product and quantities', () => {
    const dummyProduct = { priceCents: 249900 };
    expect(formatProductPrice(dummyProduct)).toBe('₹2,499');
    expect(formatProductPrice(dummyProduct, 2)).toBe('₹4,998');
  });
});
