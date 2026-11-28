import { describe, it, expect } from 'vitest';
import { PRODUCTS, PRODUCTS_BY_ID, getProduct } from './products';

describe('products domain module', () => {
  it('defines the fixed product catalogue from the spec', () => {
    expect(PRODUCTS).toHaveLength(2);

    expect(PRODUCTS_BY_ID.notebook).toEqual({
      id: 'notebook',
      name: 'Notebook',
      priceCents: 1999,
    });

    expect(PRODUCTS_BY_ID.mug).toEqual({
      id: 'mug',
      name: 'Mug',
      priceCents: 749,
    });
  });

  it('retrieves products by id correctly', () => {
    expect(getProduct('notebook')).toEqual(PRODUCTS_BY_ID.notebook);
    expect(getProduct('mug')).toEqual(PRODUCTS_BY_ID.mug);
    expect(getProduct('unknown')).toBeUndefined();
  });
});
