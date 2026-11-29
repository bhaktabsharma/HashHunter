/** Real HMAC via SubtleCrypto.sign/verify. */

export type HmacHashAlgorithm = 'SHA-256' | 'SHA-384' | 'SHA-512';

const textEncoder = new TextEncoder();

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** See the identical helper (and its rationale) in crypto/aes.ts. */
function asBuffer(bytes: Uint8Array): BufferSource {
  return bytes as BufferSource;
}

async function importHmacKey(key: string, hash: HmacHashAlgorithm): Promise<CryptoKey> {
  if (!key) throw new Error('HMAC key must not be empty.');
  return crypto.subtle.importKey(
    'raw',
    asBuffer(textEncoder.encode(key)),
    { name: 'HMAC', hash },
    false,
    ['sign', 'verify'],
  );
}

export async function computeHmac(message: string, key: string, hash: HmacHashAlgorithm): Promise<string> {
  const cryptoKey = await importHmacKey(key, hash);
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, asBuffer(textEncoder.encode(message)));
  return bytesToHex(new Uint8Array(signature));
}

function hexToBytes(hex: string): Uint8Array {
  const cleaned = hex.trim().replace(/\s+/g, '');
  if (!/^[0-9a-fA-F]*$/.test(cleaned) || cleaned.length % 2 !== 0) {
    throw new Error('Expected hex must be an even number of 0-9/a-f characters.');
  }
  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = parseInt(cleaned.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

/**
 * Verifies using SubtleCrypto.verify, which performs a constant-time
 * comparison internally — unlike comparing two hex strings with `===`,
 * which leaks timing information about where the first mismatch occurs.
 * This matters here specifically because HMAC verification is a classic
 * timing-attack target.
 */
export async function verifyHmac(
  message: string,
  key: string,
  hash: HmacHashAlgorithm,
  expectedHex: string,
): Promise<boolean> {
  const cryptoKey = await importHmacKey(key, hash);
  const expectedBytes = hexToBytes(expectedHex);
  return crypto.subtle.verify('HMAC', cryptoKey, asBuffer(expectedBytes), asBuffer(textEncoder.encode(message)));
}
