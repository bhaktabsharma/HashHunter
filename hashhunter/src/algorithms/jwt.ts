/**
 * JWT decoding and (where supported) signature verification.
 *
 * Decoding a JWT's header/payload requires no key and proves nothing about
 * authenticity — anyone can forge a JWT with an arbitrary payload, since the
 * payload is only base64url, not encrypted or sealed. This module's decode
 * functions never claim validity; only verifySignature, given the right
 * key/secret, can say whether a signature checks out, and even then only
 * for the algorithms listed in SUPPORTED_VERIFY_ALGORITHMS below.
 */

export interface JwtParts {
  headerB64: string;
  payloadB64: string;
  signatureB64: string;
}

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  parts: JwtParts;
}

function base64UrlDecodeToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

function base64UrlDecodeToString(input: string): string {
  const bytes = base64UrlDecodeToBytes(input);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function decodeJwt(token: string): DecodedJwt {
  const trimmed = token.trim();
  const parts = trimmed.split('.');
  if (parts.length !== 3) {
    throw new Error(`Not a JWT: expected 3 dot-separated parts (header.payload.signature), found ${parts.length}.`);
  }
  const [headerB64, payloadB64, signatureB64] = parts;

  let header: unknown;
  let payload: unknown;
  try {
    header = JSON.parse(base64UrlDecodeToString(headerB64));
  } catch {
    throw new Error('Header is not valid Base64URL-encoded JSON.');
  }
  try {
    payload = JSON.parse(base64UrlDecodeToString(payloadB64));
  } catch {
    throw new Error('Payload is not valid Base64URL-encoded JSON.');
  }
  if (typeof header !== 'object' || header === null || typeof payload !== 'object' || payload === null) {
    throw new Error('Header and payload must both decode to JSON objects.');
  }

  return {
    header: header as Record<string, unknown>,
    payload: payload as Record<string, unknown>,
    parts: { headerB64, payloadB64, signatureB64 },
  };
}

const TIME_CLAIMS = ['exp', 'iat', 'nbf'] as const;

export interface TimeClaimInfo {
  claim: string;
  unixSeconds: number;
  iso: string;
  relativeToNow: 'past' | 'future';
}

export function extractTimeClaims(payload: Record<string, unknown>): TimeClaimInfo[] {
  const now = Date.now();
  const results: TimeClaimInfo[] = [];
  for (const claim of TIME_CLAIMS) {
    const value = payload[claim];
    if (typeof value === 'number' && Number.isFinite(value)) {
      const ms = value * 1000;
      results.push({
        claim,
        unixSeconds: value,
        iso: new Date(ms).toISOString(),
        relativeToNow: ms < now ? 'past' : 'future',
      });
    }
  }
  return results;
}

export type VerifyAlgorithm = 'HS256' | 'HS384' | 'HS512' | 'RS256' | 'RS384' | 'RS512';
export const SUPPORTED_VERIFY_ALGORITHMS: VerifyAlgorithm[] = ['HS256', 'HS384', 'HS512', 'RS256', 'RS384', 'RS512'];

const HMAC_HASH: Record<string, 'SHA-256' | 'SHA-384' | 'SHA-512'> = {
  HS256: 'SHA-256',
  HS384: 'SHA-384',
  HS512: 'SHA-512',
};
const RSA_HASH: Record<string, 'SHA-256' | 'SHA-384' | 'SHA-512'> = {
  RS256: 'SHA-256',
  RS384: 'SHA-384',
  RS512: 'SHA-512',
};

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const body = pem
    .trim()
    .replace(/-----BEGIN [^-]+-----/, '')
    .replace(/-----END [^-]+-----/, '')
    .replace(/\s+/g, '');
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

export interface VerifyResult {
  verified: boolean;
  reason: string;
}

/**
 * Verifies a JWT's signature. `secretOrPublicKeyPem` is the shared HMAC
 * secret for HS* algorithms, or a SPKI PEM public key for RS* algorithms.
 * Algorithms outside SUPPORTED_VERIFY_ALGORITHMS (including "none", which
 * is never treated as valid under any circumstance) return verified: false
 * with an explanatory reason rather than throwing or silently passing.
 */
export async function verifyJwtSignature(token: string, secretOrPublicKeyPem: string): Promise<VerifyResult> {
  const { header, parts } = decodeJwt(token);
  const alg = typeof header.alg === 'string' ? header.alg : undefined;

  if (!alg) return { verified: false, reason: 'Header has no "alg" field.' };
  if (alg.toLowerCase() === 'none') {
    return { verified: false, reason: '"none" is never a valid signature — this token is unsigned.' };
  }
  if (!SUPPORTED_VERIFY_ALGORITHMS.includes(alg as VerifyAlgorithm)) {
    return { verified: false, reason: `Verification for "${alg}" is not supported by this tool (only HS256/384/512 and RS256/384/512 are).` };
  }

  const signedData = new TextEncoder().encode(`${parts.headerB64}.${parts.payloadB64}`);
  const signature = base64UrlDecodeToBytes(parts.signatureB64);

  try {
    if (alg in HMAC_HASH) {
      const key = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(secretOrPublicKeyPem),
        { name: 'HMAC', hash: HMAC_HASH[alg] },
        false,
        ['verify'],
      );
      const ok = await crypto.subtle.verify('HMAC', key, signature as BufferSource, signedData as BufferSource);
      return { verified: ok, reason: ok ? 'HMAC signature matches.' : 'HMAC signature does not match this secret.' };
    }

    // RS*
    const der = pemToArrayBuffer(secretOrPublicKeyPem);
    const key = await crypto.subtle.importKey(
      'spki',
      der,
      { name: 'RSASSA-PKCS1-v1_5', hash: RSA_HASH[alg] },
      false,
      ['verify'],
    );
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, signature as BufferSource, signedData as BufferSource);
    return { verified: ok, reason: ok ? 'RSA signature matches.' : 'RSA signature does not match this public key.' };
  } catch (err) {
    return {
      verified: false,
      reason: err instanceof Error ? `Could not verify: ${err.message}` : 'Could not verify: invalid key or signature.',
    };
  }
}
