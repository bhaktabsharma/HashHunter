import { describe, expect, it } from 'vitest';
import { decodeJwt, extractTimeClaims, verifyJwtSignature } from '../algorithms/jwt';
import { computeHmac } from '../crypto/hmac';

function base64url(input: string): string {
  return btoa(input).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function makeHs256Jwt(payload: Record<string, unknown>, secret: string): Promise<string> {
  const header = { alg: 'HS256', typ: 'JWT' };
  const headerB64 = base64url(JSON.stringify(header));
  const payloadB64 = base64url(JSON.stringify(payload));
  const signingInput = `${headerB64}.${payloadB64}`;
  // computeHmac returns hex; JWT signatures are base64url of the raw bytes,
  // so convert hex -> bytes -> base64url for a realistic token.
  const hex = await computeHmac(signingInput, secret, 'SHA-256');
  const bytes = Uint8Array.from(hex.match(/.{2}/g)!.map((b) => parseInt(b, 16)));
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  const sigB64 = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${signingInput}.${sigB64}`;
}

describe('decodeJwt', () => {
  it('decodes header and payload from a well-formed token', async () => {
    const token = await makeHs256Jwt({ sub: 'user-1', iat: 1700000000 }, 'secret');
    const decoded = decodeJwt(token);
    expect(decoded.header.alg).toBe('HS256');
    expect(decoded.payload.sub).toBe('user-1');
  });

  it('rejects a token without exactly 3 parts', () => {
    expect(() => decodeJwt('not.a.valid.jwt.token')).toThrow();
    expect(() => decodeJwt('onlyonepart')).toThrow();
  });

  it('rejects a header/payload that is not valid JSON', () => {
    expect(() => decodeJwt('not-base64!.also-not.sig')).toThrow();
  });
});

describe('extractTimeClaims', () => {
  it('extracts exp/iat/nbf as ISO dates with past/future relative to now', () => {
    const past = Math.floor(Date.now() / 1000) - 3600;
    const future = Math.floor(Date.now() / 1000) + 3600;
    const claims = extractTimeClaims({ iat: past, exp: future });
    const exp = claims.find((c) => c.claim === 'exp');
    const iat = claims.find((c) => c.claim === 'iat');
    expect(exp?.relativeToNow).toBe('future');
    expect(iat?.relativeToNow).toBe('past');
  });

  it('ignores non-numeric or absent time claims', () => {
    expect(extractTimeClaims({ sub: 'x' })).toHaveLength(0);
  });
});

describe('verifyJwtSignature', () => {
  it('verifies a correctly-signed HS256 token with the right secret', async () => {
    const token = await makeHs256Jwt({ sub: 'user-1' }, 'correct-secret');
    const result = await verifyJwtSignature(token, 'correct-secret');
    expect(result.verified).toBe(true);
  });

  it('rejects an HS256 token with the wrong secret', async () => {
    const token = await makeHs256Jwt({ sub: 'user-1' }, 'correct-secret');
    const result = await verifyJwtSignature(token, 'wrong-secret');
    expect(result.verified).toBe(false);
  });

  it('never verifies an "alg: none" token, even with an empty signature', async () => {
    const header = base64url(JSON.stringify({ alg: 'none', typ: 'JWT' }));
    const payload = base64url(JSON.stringify({ sub: 'attacker' }));
    const token = `${header}.${payload}.`;
    const result = await verifyJwtSignature(token, 'anything');
    expect(result.verified).toBe(false);
    expect(result.reason).toMatch(/none/i);
  });

  it('reports unsupported algorithms rather than silently failing or passing', async () => {
    const header = base64url(JSON.stringify({ alg: 'ES256', typ: 'JWT' }));
    const payload = base64url(JSON.stringify({ sub: 'x' }));
    const token = `${header}.${payload}.sig`;
    const result = await verifyJwtSignature(token, 'anything');
    expect(result.verified).toBe(false);
    expect(result.reason).toMatch(/not supported/i);
  });
});
