/**
 * Real hash implementations, split by source so the UI can be honest about
 * what runs natively in the browser versus what comes from a library:
 *
 *  - Web Crypto's SubtleCrypto.digest() natively supports SHA-1, SHA-256,
 *    SHA-384 and SHA-512 only. It does NOT support MD5, SHA-224, SHA3-*,
 *    SHA-512/256, BLAKE2 or BLAKE3 — there is no native browser API for
 *    those, so we use @noble/hashes (audited, zero-dependency, pure JS/TS)
 *    for them instead of silently pretending the browser does it natively.
 */
import { md5 } from '@noble/hashes/legacy';
import { sha224, sha512_256 } from '@noble/hashes/sha2';
import { sha3_256, sha3_512 } from '@noble/hashes/sha3';
import { blake2b, blake2s } from '@noble/hashes/blake2';
import { blake3 } from '@noble/hashes/blake3';
import { bytesToHex } from '@noble/hashes/utils';

export type HashAlgorithmId =
  | 'MD5'
  | 'SHA-1'
  | 'SHA-224'
  | 'SHA-256'
  | 'SHA-384'
  | 'SHA-512'
  | 'SHA3-256'
  | 'SHA3-512'
  | 'SHA-512/256'
  | 'BLAKE2b'
  | 'BLAKE2s'
  | 'BLAKE3';

export interface HashAlgorithmInfo {
  id: HashAlgorithmId;
  label: string;
  digestBits: number;
  source: 'Web Crypto API (native)' | '@noble/hashes (pure JS)';
}

export const HASH_ALGORITHMS: HashAlgorithmInfo[] = [
  { id: 'MD5', label: 'MD5', digestBits: 128, source: '@noble/hashes (pure JS)' },
  { id: 'SHA-1', label: 'SHA-1', digestBits: 160, source: 'Web Crypto API (native)' },
  { id: 'SHA-224', label: 'SHA-224', digestBits: 224, source: '@noble/hashes (pure JS)' },
  { id: 'SHA-256', label: 'SHA-256', digestBits: 256, source: 'Web Crypto API (native)' },
  { id: 'SHA-384', label: 'SHA-384', digestBits: 384, source: 'Web Crypto API (native)' },
  { id: 'SHA-512', label: 'SHA-512', digestBits: 512, source: 'Web Crypto API (native)' },
  { id: 'SHA3-256', label: 'SHA3-256', digestBits: 256, source: '@noble/hashes (pure JS)' },
  { id: 'SHA3-512', label: 'SHA3-512', digestBits: 512, source: '@noble/hashes (pure JS)' },
  {
    id: 'SHA-512/256',
    label: 'SHA-512/256',
    digestBits: 256,
    source: '@noble/hashes (pure JS)',
  },
  { id: 'BLAKE2b', label: 'BLAKE2b', digestBits: 512, source: '@noble/hashes (pure JS)' },
  { id: 'BLAKE2s', label: 'BLAKE2s', digestBits: 256, source: '@noble/hashes (pure JS)' },
  { id: 'BLAKE3', label: 'BLAKE3', digestBits: 256, source: '@noble/hashes (pure JS)' },
];

const WEB_CRYPTO_ALGORITHMS: Record<string, string> = {
  'SHA-1': 'SHA-1',
  'SHA-256': 'SHA-256',
  'SHA-384': 'SHA-384',
  'SHA-512': 'SHA-512',
};

async function digestWithWebCrypto(algorithm: string, data: Uint8Array): Promise<string> {
  // TypeScript's DOM lib types BufferSource as backed specifically by
  // ArrayBuffer, while a generic Uint8Array may be backed by any
  // ArrayBufferLike (e.g. SharedArrayBuffer). The data here always comes
  // from TextEncoder.encode() or file.arrayBuffer(), both real ArrayBuffers,
  // so this cast is safe rather than a type-safety workaround.
  const buffer = await crypto.subtle.digest(algorithm, data as BufferSource);
  return bytesToHex(new Uint8Array(buffer));
}

/** Computes one hash of `data` using the requested algorithm. */
export async function computeHash(id: HashAlgorithmId, data: Uint8Array): Promise<string> {
  if (id in WEB_CRYPTO_ALGORITHMS) {
    return digestWithWebCrypto(WEB_CRYPTO_ALGORITHMS[id], data);
  }

  switch (id) {
    case 'MD5':
      return bytesToHex(md5(data));
    case 'SHA-224':
      return bytesToHex(sha224(data));
    case 'SHA3-256':
      return bytesToHex(sha3_256(data));
    case 'SHA3-512':
      return bytesToHex(sha3_512(data));
    case 'SHA-512/256':
      return bytesToHex(sha512_256(data));
    case 'BLAKE2b':
      return bytesToHex(blake2b(data));
    case 'BLAKE2s':
      return bytesToHex(blake2s(data));
    case 'BLAKE3':
      return bytesToHex(blake3(data));
    default:
      throw new Error(`Unsupported algorithm: ${id}`);
  }
}

/** Computes several algorithms over the same input in parallel. */
export async function computeHashes(
  ids: HashAlgorithmId[],
  data: Uint8Array,
): Promise<Record<HashAlgorithmId, string>> {
  const entries = await Promise.all(
    ids.map(async (id) => [id, await computeHash(id, data)] as const),
  );
  return Object.fromEntries(entries) as Record<HashAlgorithmId, string>;
}
