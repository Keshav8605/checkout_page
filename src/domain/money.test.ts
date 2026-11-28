import { describe, it, expect } from 'vitest';
import { formatCents } from './money';

describe('money domain module', () => {
  it('formats cents in INR according to spec', () => {
    expect(formatCents(0)).toBe('₹0');
    expect(formatCents(249900)).toBe('₹2,499');
    expect(formatCents(349900)).toBe('₹3,499');
    expect(formatCents(599800)).toBe('₹5,998');
    expect(formatCents(50000)).toBe('₹500');
    expect(formatCents(224910)).toBe('₹2,249.10');
  });
});
