import { describe, it, expect } from 'vitest';
import {
  validate,
  COPY_EMPTY_CART_ERROR,
  COPY_NAME_ERROR,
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
    expect(COPY_PROCESSING_STATUS).toBe('Processing your order...');
    expect(COPY_CONFIRMATION_HEADING).toBe('Order confirmed');
  });

  it('validates empty cart', () => {
    const errors = validate({ items: {}, name: 'Alice' });
    expect(errors.cart).toBe(COPY_EMPTY_CART_ERROR);
    expect(errors.name).toBeUndefined();
  });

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
