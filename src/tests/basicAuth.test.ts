import { describe, expect, it } from 'vitest';
import { decodeBasicAuth, encodeBasicAuth } from '../algorithms/basicAuth';

describe('decodeBasicAuth', () => {
  it('decodes a full "Basic <base64>" header value', () => {
    // "user:pass" base64-encoded
    const result = decodeBasicAuth('Basic dXNlcjpwYXNz');
    expect(result.username).toBe('user');
    expect(result.password).toBe('pass');
  });

  it('decodes the base64 value alone, without the "Basic " prefix', () => {
    const result = decodeBasicAuth('dXNlcjpwYXNz');
    expect(result.username).toBe('user');
    expect(result.password).toBe('pass');
  });

  it('handles a password that itself contains a colon', () => {
    // "admin:pa:ss" base64-encoded
    const result = decodeBasicAuth(btoa('admin:pa:ss'));
    expect(result.username).toBe('admin');
    expect(result.password).toBe('pa:ss');
  });

  it('rejects invalid Base64', () => {
    expect(() => decodeBasicAuth('not valid base64!!!')).toThrow();
  });

  it('rejects a decoded value with no colon separator', () => {
    expect(() => decodeBasicAuth(btoa('no-colon-here'))).toThrow();
  });
});

describe('encodeBasicAuth / decodeBasicAuth round trip', () => {
  it('round-trips arbitrary username/password pairs', () => {
    const encoded = encodeBasicAuth('my-user', 'p@ssw0rd!');
    const decoded = decodeBasicAuth(encoded);
    expect(decoded.username).toBe('my-user');
    expect(decoded.password).toBe('p@ssw0rd!');
  });
});
