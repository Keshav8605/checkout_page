export const REFERENCE_CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const REFERENCE_PREFIX = 'ORD-';
export const REFERENCE_RANDOM_LENGTH = 8;

export interface CryptoRandomSource {
  getRandomValues<T extends ArrayBufferView>(array: T): T;
}

/**
 * Generates an order reference: "ORD-" + 8 random characters from
 * "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" using crypto.getRandomValues.
 */
export function generateReference(
  randomSource: CryptoRandomSource = globalThis.crypto,
): string {
  const bytes = new Uint8Array(REFERENCE_RANDOM_LENGTH);
  randomSource.getRandomValues(bytes);

  let ref = REFERENCE_PREFIX;
  const charsetLen = REFERENCE_CHARSET.length;
  for (let i = 0; i < REFERENCE_RANDOM_LENGTH; i++) {
    const byte = bytes[i]!;
    ref += REFERENCE_CHARSET[byte % charsetLen];
  }
  return ref;
}
