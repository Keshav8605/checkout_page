import { describe, it, expect } from 'vitest';
import {
  validate,
  validateStreetAddress,
  COPY_EMPTY_CART_ERROR,
  COPY_NAME_ERROR,
  COPY_STREET_ADDRESS_ERROR,
  COPY_EMPTY_CART_INFO,
  COPY_PROCESSING_STATUS,
  COPY_CONFIRMATION_HEADING,
} from './validation';

describe('validation domain module', () => {
  it('exports exact copy strings defined in the spec', () => {
    expect(COPY_EMPTY_CART_INFO).toBe('No items yet. Add a product to get started.');
    expect(COPY_EMPTY_CART_ERROR).toBe(
      'Your cart is empty. Add at least one item before placing your order.',
    );
    expect(COPY_NAME_ERROR).toBe('Please enter your name.');
    expect(COPY_STREET_ADDRESS_ERROR).toBe('Please enter your street address.');
    expect(COPY_PROCESSING_STATUS).toBe('Processing your order...');
    expect(COPY_CONFIRMATION_HEADING).toBe('Order confirmed');
  });

  describe('cart validation', () => {
    it('validates empty cart', () => {
      const errors = validate({ items: {}, name: 'Alice' });
      expect(errors.cart).toBe(COPY_EMPTY_CART_ERROR);
      expect(errors.name).toBeUndefined();
    });
  });

  describe('name validation', () => {
    it('validates blank name', () => {
      const errors = validate({ items: { headphones: 1 }, name: '' });
      expect(errors.name).toBe(COPY_NAME_ERROR);
      expect(errors.cart).toBeUndefined();
    });

    it('validates whitespace-only name', () => {
      const errors = validate({ items: { headphones: 1 }, name: '   \t  ' });
      expect(errors.name).toBe(COPY_NAME_ERROR);
      expect(errors.cart).toBeUndefined();
    });

    it('validates 81-char name (> 80 characters)', () => {
      const longName = 'a'.repeat(81);
      const errors = validate({ items: { headphones: 1 }, name: longName });
      expect(errors.name).toBe(COPY_NAME_ERROR);
      expect(errors.cart).toBeUndefined();
    });

    it('accepts valid 80-char name', () => {
      const maxValidName = 'a'.repeat(80);
      const errors = validate({ items: { headphones: 1 }, name: maxValidName });
      expect(errors.name).toBeUndefined();
      expect(errors.cart).toBeUndefined();
    });

    it('accepts valid inputs', () => {
      const errors = validate({ items: { headphones: 2 }, name: 'Jane Doe' });
      expect(errors.name).toBeUndefined();
      expect(errors.cart).toBeUndefined();
    });
  });

  describe('street-address validation', () => {
    it('rejects blank street address', () => {
      expect(validateStreetAddress('')).toBe(COPY_STREET_ADDRESS_ERROR);
    });

    it('rejects whitespace-only street address', () => {
      expect(validateStreetAddress('   \t \n ')).toBe(COPY_STREET_ADDRESS_ERROR);
    });

    it('accepts valid street address', () => {
      expect(validateStreetAddress('123 MG Road, Bengaluru 560001')).toBeUndefined();
    });

    it('validates street address when passed to full validate() function', () => {
      const withBlankAddress = validate({
        items: { headphones: 1 },
        name: 'Asha Verma',
        streetAddress: '   ',
      });
      expect(withBlankAddress.streetAddress).toBe(COPY_STREET_ADDRESS_ERROR);

      const withValidAddress = validate({
        items: { headphones: 1 },
        name: 'Asha Verma',
        streetAddress: '742 Evergreen Terrace',
      });
      expect(withValidAddress.streetAddress).toBeUndefined();
    });
  });
});
