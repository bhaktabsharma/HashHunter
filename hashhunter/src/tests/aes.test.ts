import { describe, expect, it } from 'vitest';
import {
  decryptAesGcm,
  deriveAesKeyFromPassword,
  encryptAesGcm,
  exportAesKeyRaw,
  generateAesKey,
  importAesKeyRaw,
} from '../crypto/aes';

describe('AES-GCM round trip', () => {
  it('encrypts and decrypts back to the original plaintext with a random key', async () => {
    const key = await generateAesKey();
    const { ivBase64, ciphertextBase64 } = await encryptAesGcm(key, 'the quick brown fox');
    const plaintext = await decryptAesGcm(key, ivBase64, ciphertextBase64);
    expect(plaintext).toBe('the quick brown fox');
  });

  it('produces a different IV (and ciphertext) on each call', async () => {
    const key = await generateAesKey();
    const a = await encryptAesGcm(key, 'same message');
    const b = await encryptAesGcm(key, 'same message');
    expect(a.ivBase64).not.toBe(b.ivBase64);
    expect(a.ciphertextBase64).not.toBe(b.ciphertextBase64);
  });

  it('fails authentication (throws) when decrypting with the wrong key', async () => {
    const key1 = await generateAesKey();
    const key2 = await generateAesKey();
    const { ivBase64, ciphertextBase64 } = await encryptAesGcm(key1, 'secret');
    await expect(decryptAesGcm(key2, ivBase64, ciphertextBase64)).rejects.toThrow();
  });

  it('fails authentication when the ciphertext is tampered with', async () => {
    const key = await generateAesKey();
    const { ivBase64, ciphertextBase64 } = await encryptAesGcm(key, 'secret message');
    const tampered = ciphertextBase64.slice(0, -2) + (ciphertextBase64.slice(-2) === 'AA' ? 'BB' : 'AA');
    await expect(decryptAesGcm(key, ivBase64, tampered)).rejects.toThrow();
  });

  it('round-trips an exported/imported raw key', async () => {
    const key = await generateAesKey();
    const exported = await exportAesKeyRaw(key);
    const reimported = await importAesKeyRaw(exported);
    const { ivBase64, ciphertextBase64 } = await encryptAesGcm(key, 'portable key test');
    expect(await decryptAesGcm(reimported, ivBase64, ciphertextBase64)).toBe('portable key test');
  });

  it('rejects an invalid raw key length', async () => {
    await expect(importAesKeyRaw(btoa('too-short'))).rejects.toThrow();
  });
});

describe('deriveAesKeyFromPassword', () => {
  // These derive at the real 600,000 PBKDF2 iterations the app uses, so
  // each one takes noticeably longer than a typical unit test.
  it(
    'derives the same key from the same password and salt',
    async () => {
      const salt = btoa('fixed-salt-16byt');
      const keyA = await deriveAesKeyFromPassword('correct horse battery staple', salt);
      const keyB = await deriveAesKeyFromPassword('correct horse battery staple', salt);
      const { ivBase64, ciphertextBase64 } = await encryptAesGcm(keyA, 'derived key test');
      expect(await decryptAesGcm(keyB, ivBase64, ciphertextBase64)).toBe('derived key test');
    },
    20000,
  );

  it(
    'derives a different key for a different salt',
    async () => {
      const keyA = await deriveAesKeyFromPassword('same-password', btoa('salt-one-16bytes'));
      const keyB = await deriveAesKeyFromPassword('same-password', btoa('salt-two-16bytes'));
      const { ivBase64, ciphertextBase64 } = await encryptAesGcm(keyA, 'message');
      await expect(decryptAesGcm(keyB, ivBase64, ciphertextBase64)).rejects.toThrow();
    },
    20000,
  );

  it('rejects an empty password', async () => {
    await expect(deriveAesKeyFromPassword('', btoa('salt'))).rejects.toThrow();
  });
});
