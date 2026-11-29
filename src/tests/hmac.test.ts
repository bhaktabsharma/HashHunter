import { describe, expect, it } from 'vitest';
import { computeHmac, verifyHmac } from '../crypto/hmac';

describe('computeHmac', () => {
  // RFC 4231 test case 1: key = 20 bytes of 0x0b, data = "Hi There"
  it('matches the RFC 4231 HMAC-SHA256 test case 1', async () => {
    const key = '\x0b'.repeat(20);
    const result = await computeHmac('Hi There', key, 'SHA-256');
    expect(result).toBe('b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7');
  });

  it('is deterministic for the same inputs', async () => {
    const a = await computeHmac('message', 'key', 'SHA-256');
    const b = await computeHmac('message', 'key', 'SHA-256');
    expect(a).toBe(b);
  });

  it('produces different output for a different key', async () => {
    const a = await computeHmac('message', 'key-one', 'SHA-256');
    const b = await computeHmac('message', 'key-two', 'SHA-256');
    expect(a).not.toBe(b);
  });

  it('produces the correct output length per hash algorithm', async () => {
    expect(await computeHmac('m', 'k', 'SHA-256')).toHaveLength(64);
    expect(await computeHmac('m', 'k', 'SHA-384')).toHaveLength(96);
    expect(await computeHmac('m', 'k', 'SHA-512')).toHaveLength(128);
  });

  it('rejects an empty key', async () => {
    await expect(computeHmac('message', '', 'SHA-256')).rejects.toThrow();
  });
});

describe('verifyHmac', () => {
  it('verifies a correct HMAC as valid', async () => {
    const tag = await computeHmac('payload', 'shared-secret', 'SHA-256');
    expect(await verifyHmac('payload', 'shared-secret', 'SHA-256', tag)).toBe(true);
  });

  it('rejects a tampered message', async () => {
    const tag = await computeHmac('payload', 'shared-secret', 'SHA-256');
    expect(await verifyHmac('tampered-payload', 'shared-secret', 'SHA-256', tag)).toBe(false);
  });

  it('rejects the wrong key', async () => {
    const tag = await computeHmac('payload', 'shared-secret', 'SHA-256');
    expect(await verifyHmac('payload', 'wrong-secret', 'SHA-256', tag)).toBe(false);
  });

  it('throws on a malformed expected-hex value rather than silently failing', async () => {
    await expect(verifyHmac('payload', 'key', 'SHA-256', 'not-hex!!')).rejects.toThrow();
  });
});
