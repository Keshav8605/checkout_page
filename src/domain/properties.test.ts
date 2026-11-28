import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  calculateCouponDiscount,
  calculateGrandTotalCents,
  sanitizeQuantity,
  calculateTaxCents,
  calculateShippingCents,
} from './cart';

describe('property-based tests (fast-check)', () => {
  it('property: total is always an integer', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 10_000_000 }), // subtotal
        fc.integer({ min: 0, max: 10_000_000 }), // discount
        fc.integer({ min: 0, max: 1_000_000 }),  // shipping
        fc.integer({ min: 0, max: 1_000_000 }),  // tax
        (subtotal, discount, shipping, tax) => {
          const total = calculateGrandTotalCents(subtotal, discount, shipping, tax);
          expect(Number.isInteger(total)).toBe(true);
        },
      ),
      { numRuns: 500 },
    );
  });

  it('property: total >= 0 for any inputs', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -1_000_000, max: 10_000_000 }), // subtotal
        fc.integer({ min: -1_000_000, max: 10_000_000 }), // discount
        fc.integer({ min: -100_000, max: 1_000_000 }),    // shipping
        fc.integer({ min: -100_000, max: 1_000_000 }),    // tax
        (subtotal, discount, shipping, tax) => {
          const total = calculateGrandTotalCents(subtotal, discount, shipping, tax);
          expect(total).toBeGreaterThanOrEqual(0);
        },
      ),
      { numRuns: 500 },
    );
  });

  it('property: discount never exceeds subtotal or 50000', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 20_000_000 }), // subtotalCents
        fc.string(),                              // couponCode
        (subtotal, code) => {
          const discount = calculateCouponDiscount(subtotal, code);
          expect(discount).toBeGreaterThanOrEqual(0);
          expect(discount).toBeLessThanOrEqual(subtotal);
          expect(discount).toBeLessThanOrEqual(50000);
          expect(Number.isInteger(discount)).toBe(true);
        },
      ),
      { numRuns: 1000 },
    );
  });

  it('property: total = subtotal - discount + tax + shipping when non-negative', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 5_000_000 }), // subtotal
        fc.string(),                            // couponCode
        (subtotal, code) => {
          const discount = calculateCouponDiscount(subtotal, code);
          const shipping = calculateShippingCents();
          const tax = calculateTaxCents(subtotal, discount, 0); // 0% tax per spec
          const total = calculateGrandTotalCents(subtotal, discount, shipping, tax);

          expect(total).toBe(subtotal - discount + tax + shipping);
          expect(total).toBeGreaterThanOrEqual(0);
        },
      ),
      { numRuns: 500 },
    );
  });

  it('property: sanitizeQuantity always returns an integer in [1, 99] for any string/number input', () => {
    // Test numbers (integers, floats, negative, huge, NaN, Infinity)
    fc.assert(
      fc.property(
        fc.oneof(
          fc.integer(),
          fc.float(),
          fc.double(),
          fc.constant(NaN),
          fc.constant(Infinity),
          fc.constant(-Infinity),
        ),
        (input) => {
          const result = sanitizeQuantity(input);
          expect(Number.isInteger(result)).toBe(true);
          expect(result).toBeGreaterThanOrEqual(1);
          expect(result).toBeLessThanOrEqual(99);
        },
      ),
      { numRuns: 500 },
    );

    // Test strings (random strings, numeric strings, empty, whitespace)
    fc.assert(
      fc.property(
        fc.string(),
        (input) => {
          const result = sanitizeQuantity(input);
          expect(Number.isInteger(result)).toBe(true);
          expect(result).toBeGreaterThanOrEqual(1);
          expect(result).toBeLessThanOrEqual(99);
        },
      ),
      { numRuns: 500 },
    );

    // Test arbitrary objects, booleans, null, undefined
    fc.assert(
      fc.property(
        fc.anything(),
        (input) => {
          const result = sanitizeQuantity(input);
          expect(Number.isInteger(result)).toBe(true);
          expect(result).toBeGreaterThanOrEqual(1);
          expect(result).toBeLessThanOrEqual(99);
        },
      ),
      { numRuns: 500 },
    );
  });
});
