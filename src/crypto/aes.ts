/**
 * Real AES-256-GCM via the browser's SubtleCrypto — not a reimplementation.
 * GCM is an authenticated mode: decryption with the wrong key, wrong IV, or
 * tampered ciphertext throws rather than silently returning garbage, and
 * callers must not swallow that error.
 */

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64.trim());
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

/** TypeScript's DOM lib types BufferSource as backed specifically by
 * ArrayBuffer, while a generic Uint8Array may be backed by any
 * ArrayBufferLike (e.g. SharedArrayBuffer). Every Uint8Array passed through
 * this cast here comes from TextEncoder.encode(), crypto.getRandomValues(),
 * or decoding Base64 we just produced — all real ArrayBuffers — so this is
 * a type-system mismatch, not a safety gap. See the same pattern in
 * crypto/hashAlgorithms.ts. */
function asBuffer(bytes: Uint8Array): BufferSource {
  return bytes as BufferSource;
}

export async function generateAesKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}

export async function exportAesKeyRaw(key: CryptoKey): Promise<string> {
  const raw = await crypto.subtle.exportKey('raw', key);
  return bytesToBase64(new Uint8Array(raw));
}

export async function importAesKeyRaw(base64Key: string): Promise<CryptoKey> {
  let bytes: Uint8Array;
  try {
    bytes = base64ToBytes(base64Key);
  } catch {
    throw new Error('Key must be valid Base64.');
  }
  if (bytes.length !== 16 && bytes.length !== 24 && bytes.length !== 32) {
    throw new Error('AES key must decode to 16, 24, or 32 bytes (128/192/256-bit).');
  }
  return crypto.subtle.importKey('raw', asBuffer(bytes), 'AES-GCM', true, ['encrypt', 'decrypt']);
}

export async function deriveAesKeyFromPassword(password: string, saltBase64: string): Promise<CryptoKey> {
  if (!password) throw new Error('Password must not be empty.');
  let salt: Uint8Array;
  try {
    salt = base64ToBytes(saltBase64);
  } catch {
    throw new Error('Salt must be valid Base64.');
  }
  const material = await crypto.subtle.importKey(
    'raw',
    asBuffer(textEncoder.encode(password)),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: asBuffer(salt), iterations: 600_000, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt'],
  );
}

export interface AesGcmCiphertext {
  ivBase64: string;
  ciphertextBase64: string;
}

export async function encryptAesGcm(key: CryptoKey, plaintext: string): Promise<AesGcmCiphertext> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: asBuffer(iv) },
    key,
    asBuffer(textEncoder.encode(plaintext)),
  );
  return { ivBase64: bytesToBase64(iv), ciphertextBase64: bytesToBase64(new Uint8Array(ciphertext)) };
}

export async function decryptAesGcm(key: CryptoKey, ivBase64: string, ciphertextBase64: string): Promise<string> {
  let iv: Uint8Array;
  let ciphertext: Uint8Array;
  try {
    iv = base64ToBytes(ivBase64);
    ciphertext = base64ToBytes(ciphertextBase64);
  } catch {
    throw new Error('IV and ciphertext must be valid Base64.');
  }
  let plainBuffer: ArrayBuffer;
  try {
    plainBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: asBuffer(iv) }, key, asBuffer(ciphertext));
  } catch {
    // GCM authentication failure is the expected, correct behavior for a
    // wrong key/IV or tampered ciphertext — surface it as exactly that,
    // not as a generic crash.
    throw new Error('Decryption failed: wrong key/IV, or the ciphertext has been tampered with or truncated.');
  }
  try {
    return textDecoder.decode(plainBuffer);
  } catch {
    throw new Error('Decrypted bytes are not valid UTF-8 text.');
  }
}
