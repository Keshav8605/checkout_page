import { describe, it, expect } from 'vitest';
import {
  generateReference,
  REFERENCE_CHARSET,
  CryptoRandomSource,
} from './reference';

describe('reference domain module', () => {
  it('generateReference matches /^ORD-[A-HJ-NP-Z2-9]{8}$/', () => {
    const ref = generateReference();
    expect(ref).toMatch(/^ORD-[A-HJ-NP-Z2-9]{8}$/);
  });

  it('200 generated references are all distinct', () => {
    const references = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const ref = generateReference();
      expect(ref).toMatch(/^ORD-[A-HJ-NP-Z2-9]{8}$/);
      references.add(ref);
    }
    expect(references.size).toBe(200);
  });

  it('works with a custom mock CryptoRandomSource', () => {
    const mockCrypto: CryptoRandomSource = {
      getRandomValues<T extends ArrayBufferView>(array: T): T {
        const uint8 = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
        for (let i = 0; i < uint8.length; i++) {
          uint8[i] = i; // maps to REFERENCE_CHARSET[0..7]
        }
        return array;
      },
    };

    const ref = generateReference(mockCrypto);
    const expectedChars = REFERENCE_CHARSET.slice(0, 8);
    expect(ref).toBe(`ORD-${expectedChars}`);
  });
});
