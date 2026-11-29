import { beforeAll, describe, expect, it } from 'vitest';
import {
  decryptRsaOaep,
  encryptRsaOaep,
  generateRsaKeyPairPem,
  maxOaepPlaintextBytes,
  type RsaKeyPairPem,
} from '../crypto/rsa';

describe('RSA-OAEP', () => {
  let keyPair: RsaKeyPairPem;

  // 2048-bit generation is the slowest step here; generate once and reuse
  // across tests rather than once per test.
  beforeAll(async () => {
    keyPair = await generateRsaKeyPairPem(2048);
  }, 30000);

  it('produces PEM-framed public and private keys', () => {
    expect(keyPair.publicKeyPem).toMatch(/^-----BEGIN PUBLIC KEY-----/);
    expect(keyPair.publicKeyPem.trim()).toMatch(/-----END PUBLIC KEY-----$/);
    expect(keyPair.privateKeyPem).toMatch(/^-----BEGIN PRIVATE KEY-----/);
    expect(keyPair.privateKeyPem.trim()).toMatch(/-----END PRIVATE KEY-----$/);
  });

  it('encrypts with the public key and decrypts with the private key', async () => {
    const ciphertext = await encryptRsaOaep(keyPair.publicKeyPem, 'top secret message');
    const plaintext = await decryptRsaOaep(keyPair.privateKeyPem, ciphertext);
    expect(plaintext).toBe('top secret message');
  });

  it('produces different ciphertext for the same plaintext each time (OAEP padding is randomized)', async () => {
    const a = await encryptRsaOaep(keyPair.publicKeyPem, 'same message');
    const b = await encryptRsaOaep(keyPair.publicKeyPem, 'same message');
    expect(a).not.toBe(b);
  });

  it('fails to decrypt with the wrong private key', async () => {
    const otherKeyPair = await generateRsaKeyPairPem(2048);
    const ciphertext = await encryptRsaOaep(keyPair.publicKeyPem, 'secret');
    await expect(decryptRsaOaep(otherKeyPair.privateKeyPem, ciphertext)).rejects.toThrow();
  }, 30000);

  it('rejects a plaintext larger than the OAEP limit for this key size', async () => {
    const tooLong = 'x'.repeat(maxOaepPlaintextBytes(2048) + 1);
    await expect(encryptRsaOaep(keyPair.publicKeyPem, tooLong)).rejects.toThrow();
  });

  it('rejects a malformed PEM', async () => {
    await expect(encryptRsaOaep('not a real pem', 'hello')).rejects.toThrow();
  });
});

describe('maxOaepPlaintextBytes', () => {
  it('computes modulusBytes - 2*hashBytes - 2 for SHA-256', () => {
    expect(maxOaepPlaintextBytes(2048)).toBe(2048 / 8 - 2 * 32 - 2);
  });
});
