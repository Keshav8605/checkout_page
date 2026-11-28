import { describe, it, expect } from 'vitest';
import { formatCents } from './money';

describe('money domain module', () => {
  it('formats cents according to spec', () => {
    expect(formatCents(1999)).toBe('$19.99');
    expect(formatCents(0)).toBe('$0.00');
    expect(formatCents(749)).toBe('$7.49');
    expect(formatCents(5997)).toBe('$59.97');
    expect(formatCents(7495)).toBe('$74.95');
  });
});
