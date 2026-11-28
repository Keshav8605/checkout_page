/**
 * Formats integer cents into INR currency string using en-IN locale.
 * 1 INR = 100 cents (paise).
 * - 0 -> "₹0"
 * - 249900 -> "₹2,499"
 * - 349900 -> "₹3,499"
 * - 599800 -> "₹5,998"
 * - 50000 -> "₹500"
 * - 224910 -> "₹2,249.10"
 */
export function formatCents(cents: number): string {
  if (cents === 0) return '₹0';
  const hasFraction = cents % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(cents / 100);
}

/**
 * Formats product price based on integer cents.
 */
export function formatProductPrice(product: { priceCents: number }, quantity = 1): string {
  return formatCents(product.priceCents * quantity);
}
