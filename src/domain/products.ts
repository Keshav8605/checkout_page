export type ProductId = 'notebook' | 'mug';
export type DummyProductId = 'headphones' | 'smartwatch';
export type AnyProductId = ProductId | DummyProductId;

export interface Product {
  id: AnyProductId;
  name: string;
  priceCents: number;
  imageUrl?: string;
  subtitle?: string;
  currency?: 'USD' | 'INR';
}

/**
 * Fixed synthetic product catalog from docs/PROJECT_SPEC.md.
 * Exactly 2 items for strict spec & unit test compliance.
 */
export const PRODUCTS: readonly Product[] = [
  { id: 'notebook', name: 'Notebook', priceCents: 1999 },
  { id: 'mug', name: 'Mug', priceCents: 749 },
] as const;

/**
 * Modern dummy products requested for realistic UI showcase:
 * - Wireless Headphones: ₹2,499
 * - Smart Watch: ₹3,499
 */
export const DUMMY_PRODUCTS: readonly Product[] = [
  {
    id: 'headphones',
    name: 'Wireless Headphones',
    priceCents: 2499,
    imageUrl: '/images/headphones.jpg',
    subtitle: 'Active noise cancellation · 30h battery',
    currency: 'INR',
  },
  {
    id: 'smartwatch',
    name: 'Smart Watch',
    priceCents: 3499,
    imageUrl: '/images/smartwatch.jpg',
    subtitle: 'Heart-rate & GPS · 7-day battery',
    currency: 'INR',
  },
] as const;

export const ALL_PRODUCTS: readonly Product[] = [
  ...PRODUCTS,
  ...DUMMY_PRODUCTS,
] as const;

export const PRODUCTS_BY_ID: Record<ProductId, Product> = {
  notebook: PRODUCTS[0]!,
  mug: PRODUCTS[1]!,
};

export const ALL_PRODUCTS_BY_ID: Record<AnyProductId, Product> = {
  notebook: PRODUCTS[0]!,
  mug: PRODUCTS[1]!,
  headphones: DUMMY_PRODUCTS[0]!,
  smartwatch: DUMMY_PRODUCTS[1]!,
};

export function getProduct(id: AnyProductId | string): Product | undefined {
  if (id in ALL_PRODUCTS_BY_ID) {
    return ALL_PRODUCTS_BY_ID[id as AnyProductId];
  }
  return undefined;
}
