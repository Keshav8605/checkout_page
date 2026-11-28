export type ProductId = 'headphones' | 'smartwatch';
export type LegacyProductId = 'notebook' | 'mug';
export type AnyProductId = ProductId | LegacyProductId;

export interface Product {
  id: AnyProductId;
  name: string;
  priceCents: number;
  imageUrl?: string;
  subtitle?: string;
  currency?: 'INR' | 'USD';
}

/**
 * Real active product catalog from docs/PROJECT_SPEC.md.
 * Prices in integer cents (paise): 1 INR = 100 cents.
 * - Wireless Headphones: ₹2,499 = 249900 cents
 * - Smart Watch: ₹3,499 = 349900 cents
 */
export const PRODUCTS: readonly Product[] = [
  {
    id: 'headphones',
    name: 'Wireless Headphones',
    priceCents: 249900,
    imageUrl: '/images/headphones.jpg',
    subtitle: 'Active noise cancellation · 30h battery',
    currency: 'INR',
  },
  {
    id: 'smartwatch',
    name: 'Smart Watch',
    priceCents: 349900,
    imageUrl: '/images/smartwatch.jpg',
    subtitle: 'Heart-rate & GPS · 7-day battery',
    currency: 'INR',
  },
] as const;

export const DUMMY_PRODUCTS = PRODUCTS;

export const LEGACY_PRODUCTS: readonly Product[] = [
  { id: 'notebook', name: 'Notebook', priceCents: 199900, currency: 'INR' },
  { id: 'mug', name: 'Mug', priceCents: 74900, currency: 'INR' },
] as const;

export const ALL_PRODUCTS: readonly Product[] = [
  ...PRODUCTS,
  ...LEGACY_PRODUCTS,
] as const;

export const PRODUCTS_BY_ID: Record<ProductId, Product> = {
  headphones: PRODUCTS[0]!,
  smartwatch: PRODUCTS[1]!,
};

export const ALL_PRODUCTS_BY_ID: Record<AnyProductId, Product> = {
  headphones: PRODUCTS[0]!,
  smartwatch: PRODUCTS[1]!,
  notebook: LEGACY_PRODUCTS[0]!,
  mug: LEGACY_PRODUCTS[1]!,
};

export function getProduct(id: AnyProductId | string): Product | undefined {
  if (id in ALL_PRODUCTS_BY_ID) {
    return ALL_PRODUCTS_BY_ID[id as AnyProductId];
  }
  return undefined;
}
