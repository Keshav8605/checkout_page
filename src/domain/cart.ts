import { ProductId, Product, PRODUCTS, getProduct } from './products';

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;

export interface Line {
  product: Product;
  quantity: number;
  lineTotalCents: number;
}

/**
 * Sanitises a quantity value according to the project spec:
 * - integer in range 1..99
 * - empty, non-numeric, or < 1 is ignored (reverts to last valid value, default 1)
 * - > 99 clamps to 99
 * - decimal numbers are truncated via Math.floor
 */
export function sanitizeQuantity(raw: unknown, lastValidQty = 1): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (Number.isNaN(num) || num < MIN_QUANTITY) {
    return lastValidQty;
  }
  if (num > MAX_QUANTITY) {
    return MAX_QUANTITY;
  }
  return Math.floor(num);
}

/**
 * Alias helper for clamping numeric values directly.
 */
export function clampQuantity(raw: number, lastValidQty = 1): number {
  return sanitizeQuantity(raw, lastValidQty);
}

/**
 * Calculates line total in cents (price x qty).
 */
export function lineTotalCents(productId: ProductId, qty: number): number {
  const product = getProduct(productId);
  if (!product) return 0;
  return product.priceCents * qty;
}

/**
 * Checks whether the cart has no items or 0 total quantity.
 */
export function isCartEmpty(items: Partial<Record<ProductId, number>>): boolean {
  for (const product of PRODUCTS) {
    const qty = items[product.id];
    if (qty !== undefined && qty > 0) {
      return false;
    }
  }
  return true;
}

/**
 * Calculates order total in cents (sum of line totals).
 */
export function orderTotalCents(items: Partial<Record<ProductId, number>>): number {
  let total = 0;
  for (const product of PRODUCTS) {
    const qty = items[product.id];
    if (qty !== undefined && qty > 0) {
      total += product.priceCents * qty;
    }
  }
  return total;
}

/**
 * Returns populated Line objects for all items currently in the cart with qty > 0.
 */
export function cartLines(items: Partial<Record<ProductId, number>>): Line[] {
  const lines: Line[] = [];
  for (const product of PRODUCTS) {
    const qty = items[product.id];
    if (qty !== undefined && qty > 0) {
      lines.push({
        product,
        quantity: qty,
        lineTotalCents: product.priceCents * qty,
      });
    }
  }
  return lines;
}
