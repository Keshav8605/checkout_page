export type ProductId = 'notebook' | 'mug';

export interface Product {
  id: ProductId;
  name: string;
  priceCents: number;
}

export const PRODUCTS: readonly Product[] = [
  { id: 'notebook', name: 'Notebook', priceCents: 1999 },
  { id: 'mug', name: 'Mug', priceCents: 749 },
] as const;

export const PRODUCTS_BY_ID: Record<ProductId, Product> = {
  notebook: PRODUCTS[0]!,
  mug: PRODUCTS[1]!,
};

export function getProduct(id: ProductId | string): Product | undefined {
  if (id === 'notebook' || id === 'mug') {
    return PRODUCTS_BY_ID[id];
  }
  return undefined;
}
