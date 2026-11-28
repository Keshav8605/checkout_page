import { Product } from './products';

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

/**
 * Formats integer cents into USD currency string (e.g. 1999 -> "$19.99").
 */
export function formatCents(cents: number): string {
  return usdFormatter.format(cents / 100);
}

/**
 * Formats price according to product currency (INR for dummy products, USD for standard).
 */
export function formatProductPrice(product: Product, quantity = 1): string {
  if (product.currency === 'INR') {
    const amount = product.priceCents * quantity;
    return `₹${amount.toLocaleString('en-IN')}`;
  }
  return formatCents(product.priceCents * quantity);
}
