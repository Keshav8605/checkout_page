import { describe, it, expect } from 'vitest';
import { PRODUCTS, PRODUCTS_BY_ID, getProduct } from './products';

describe('products domain module', () => {
  it('defines the real product catalogue from the spec', () => {
    expect(PRODUCTS).toHaveLength(2);

    expect(PRODUCTS_BY_ID.headphones).toEqual({
      id: 'headphones',
      name: 'Wireless Headphones',
      priceCents: 249900,
      imageUrl: '/images/headphones.jpg',
      subtitle: 'Active noise cancellation · 30h battery',
      currency: 'INR',
    });

    expect(PRODUCTS_BY_ID.smartwatch).toEqual({
      id: 'smartwatch',
      name: 'Smart Watch',
      priceCents: 349900,
      imageUrl: '/images/smartwatch.jpg',
      subtitle: 'Heart-rate & GPS · 7-day battery',
      currency: 'INR',
    });
  });

  it('retrieves products by id correctly', () => {
    expect(getProduct('headphones')).toEqual(PRODUCTS_BY_ID.headphones);
    expect(getProduct('smartwatch')).toEqual(PRODUCTS_BY_ID.smartwatch);
    expect(getProduct('unknown')).toBeUndefined();
  });
});
