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
