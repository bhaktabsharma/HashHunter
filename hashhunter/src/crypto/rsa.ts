/** Real RSA-OAEP via SubtleCrypto. PEM is just Base64-wrapped DER with a
 * header/footer — the conversion helpers below do that framing; the actual
 * key material and crypto operations are entirely SubtleCrypto's. */

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  for (const byte of new Uint8Array(buffer)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const binary = atob(b64.replace(/\s+/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

function derToPem(der: ArrayBuffer, label: 'PUBLIC KEY' | 'PRIVATE KEY'): string {
  const base64 = arrayBufferToBase64(der);
  const lines = base64.match(/.{1,64}/g) ?? [];
  return `-----BEGIN ${label}-----\n${lines.join('\n')}\n-----END ${label}-----`;
}

function pemToDer(pem: string): ArrayBuffer {
  const body = pem
    .trim()
    .replace(/-----BEGIN [^-]+-----/, '')
    .replace(/-----END [^-]+-----/, '')
    .replace(/\s+/g, '');
  if (!body) throw new Error('Not a valid PEM block.');
  try {
    return base64ToArrayBuffer(body);
  } catch {
    throw new Error('PEM body is not valid Base64.');
  }
}

export type RsaModulusLength = 2048 | 3072 | 4096;

export interface RsaKeyPairPem {
  publicKeyPem: string;
  privateKeyPem: string;
  modulusLength: RsaModulusLength;
}

export async function generateRsaKeyPairPem(modulusLength: RsaModulusLength): Promise<RsaKeyPairPem> {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: 'RSA-OAEP',
      modulusLength,
      publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
      hash: 'SHA-256',
    },
    true,
    ['encrypt', 'decrypt'],
  );
  const [publicDer, privateDer] = await Promise.all([
    crypto.subtle.exportKey('spki', keyPair.publicKey),
    crypto.subtle.exportKey('pkcs8', keyPair.privateKey),
  ]);
  return {
    publicKeyPem: derToPem(publicDer, 'PUBLIC KEY'),
    privateKeyPem: derToPem(privateDer, 'PRIVATE KEY'),
    modulusLength,
  };
}

/** Max plaintext bytes for RSA-OAEP: modulusBytes - 2*hashBytes - 2 (SHA-256 → hashBytes=32). */
export function maxOaepPlaintextBytes(modulusLength: RsaModulusLength): number {
  return modulusLength / 8 - 2 * 32 - 2;
}

async function importPublicKey(pem: string): Promise<CryptoKey> {
  let der: ArrayBuffer;
  try {
    der = pemToDer(pem);
  } catch (err) {
    throw err instanceof Error ? err : new Error('Invalid public key PEM.');
  }
  try {
    return await crypto.subtle.importKey('spki', der, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
  } catch {
    throw new Error('Could not import this as an RSA-OAEP public key (SPKI/PEM).');
  }
}

async function importPrivateKey(pem: string): Promise<CryptoKey> {
  let der: ArrayBuffer;
  try {
    der = pemToDer(pem);
  } catch (err) {
    throw err instanceof Error ? err : new Error('Invalid private key PEM.');
  }
  try {
    return await crypto.subtle.importKey('pkcs8', der, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']);
  } catch {
    throw new Error('Could not import this as an RSA-OAEP private key (PKCS8/PEM).');
  }
}

export async function encryptRsaOaep(publicKeyPem: string, plaintext: string): Promise<string> {
  const key = await importPublicKey(publicKeyPem);
  const data = textEncoder.encode(plaintext);
  try {
    const ciphertext = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, key, data);
    return arrayBufferToBase64(ciphertext);
  } catch {
    throw new Error(
      'Encryption failed — the message is likely too long for this key size. RSA-OAEP can only encrypt short messages directly (see the size limit shown above); use AES-GCM for larger data.',
    );
  }
}

export async function decryptRsaOaep(privateKeyPem: string, ciphertextBase64: string): Promise<string> {
  const key = await importPrivateKey(privateKeyPem);
  let ciphertext: ArrayBuffer;
  try {
    ciphertext = base64ToArrayBuffer(ciphertextBase64);
  } catch {
    throw new Error('Ciphertext must be valid Base64.');
  }
  let plainBuffer: ArrayBuffer;
  try {
    plainBuffer = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, key, ciphertext);
  } catch {
    throw new Error('Decryption failed: wrong private key, or the ciphertext is invalid/corrupted.');
  }
  try {
    return textDecoder.decode(plainBuffer);
  } catch {
    throw new Error('Decrypted bytes are not valid UTF-8 text.');
  }
}
