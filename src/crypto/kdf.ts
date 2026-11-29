import { bytesToHex } from '@noble/hashes/utils';

export type Pbkdf2HashAlgorithm = 'SHA-256' | 'SHA-384' | 'SHA-512';

export interface Pbkdf2Options {
  password: string;
  salt: string;
  iterations: number;
  hash: Pbkdf2HashAlgorithm;
  /** Output length in bytes. */
  keyLength: number;
}

/**
 * Derives a key with PBKDF2 using the browser's real SubtleCrypto
 * implementation (crypto.subtle.deriveBits) — not a reimplementation. The
 * salt is taken as UTF-8 text here for simplicity; a real credential-
 * storage system should use a random binary salt generated once per
 * credential (see the Salt Generator in this same module) and store it
 * alongside the derived key.
 */
export async function deriveWithPbkdf2(options: Pbkdf2Options): Promise<string> {
  if (options.iterations < 1) throw new Error('Iterations must be at least 1.');
  if (options.keyLength < 1) throw new Error('Key length must be at least 1 byte.');

  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(options.password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode(options.salt),
      iterations: options.iterations,
      hash: options.hash,
    },
    keyMaterial,
    options.keyLength * 8,
  );

  return bytesToHex(new Uint8Array(derivedBits));
}

/** Rough, hardware-dependent timing estimate — actually measured, not a
 * hardcoded guess, so it reflects the device this runs on. */
export async function benchmarkPbkdf2Iterations(hash: Pbkdf2HashAlgorithm): Promise<number> {
  const sampleIterations = 50_000;
  const start = performance.now();
  await deriveWithPbkdf2({
    password: 'benchmark-password',
    salt: 'benchmark-salt',
    iterations: sampleIterations,
    hash,
    keyLength: 32,
  });
  const elapsedMs = performance.now() - start;
  return elapsedMs > 0 ? Math.round((sampleIterations / elapsedMs) * 1000) : 0;
}
