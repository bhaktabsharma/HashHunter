import { describe, expect, it } from 'vitest';
import { deriveWithPbkdf2 } from '../crypto/kdf';

describe('deriveWithPbkdf2', () => {
  // Widely-cited PBKDF2-HMAC-SHA256 test vector (password="password",
  // salt="salt", 1 iteration, 20-byte output), as used in Go's
  // golang.org/x/crypto/pbkdf2 test suite and consistent with other
  // independent implementations' test suites.
  it('matches a published PBKDF2-HMAC-SHA256 test vector', async () => {
    const result = await deriveWithPbkdf2({
      password: 'password',
      salt: 'salt',
      iterations: 1,
      hash: 'SHA-256',
      keyLength: 20,
    });
    expect(result).toBe('120fb6cffcf8b32c43e7225256c4f837a86548c9');
  });

  it('matches the same vector at 2 iterations', async () => {
    const result = await deriveWithPbkdf2({
      password: 'password',
      salt: 'salt',
      iterations: 2,
      hash: 'SHA-256',
      keyLength: 20,
    });
    expect(result).toBe('ae4d0c95af6b46d32d0adff928f06dd02a303f8e');
  });

  it('is deterministic for the same inputs', async () => {
    const options = { password: 'hunter2', salt: 'a-salt', iterations: 1000, hash: 'SHA-256' as const, keyLength: 32 };
    const a = await deriveWithPbkdf2(options);
    const b = await deriveWithPbkdf2(options);
    expect(a).toBe(b);
  });

  it('produces different output for a different salt', async () => {
    const base = { password: 'hunter2', iterations: 1000, hash: 'SHA-256' as const, keyLength: 32 };
    const a = await deriveWithPbkdf2({ ...base, salt: 'salt-one' });
    const b = await deriveWithPbkdf2({ ...base, salt: 'salt-two' });
    expect(a).not.toBe(b);
  });

  it('produces output of the requested byte length (as hex chars)', async () => {
    const result = await deriveWithPbkdf2({ password: 'x', salt: 'y', iterations: 10, hash: 'SHA-512', keyLength: 64 });
    expect(result).toHaveLength(128);
  });

  it('rejects a non-positive iteration count', async () => {
    await expect(
      deriveWithPbkdf2({ password: 'x', salt: 'y', iterations: 0, hash: 'SHA-256', keyLength: 16 }),
    ).rejects.toThrow();
  });
});
