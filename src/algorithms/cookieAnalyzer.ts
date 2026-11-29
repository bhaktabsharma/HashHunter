/**
 * Parses a Set-Cookie-style string and flags common misconfigurations
 * heuristically. This is static inspection of text the user pasted — it
 * cannot see the actual request/response context (scheme, other headers,
 * server config), so findings are phrased as "worth checking," never as
 * proof of a vulnerability.
 */

export interface ParsedCookie {
  name: string;
  value: string;
  attributes: Record<string, string | true>;
}

export interface CookieFinding {
  severity: 'info' | 'warning';
  message: string;
}

const KNOWN_ATTRIBUTES = new Set([
  'expires', 'max-age', 'domain', 'path', 'secure', 'httponly', 'samesite', 'partitioned',
]);

export function parseCookieString(raw: string): ParsedCookie {
  const parts = raw.split(';').map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) throw new Error('Nothing to parse.');

  const [nameValue, ...attrParts] = parts;
  const eqIndex = nameValue.indexOf('=');
  if (eqIndex === -1) throw new Error('First segment must be name=value.');
  const name = nameValue.slice(0, eqIndex).trim();
  const value = nameValue.slice(eqIndex + 1).trim();

  const attributes: Record<string, string | true> = {};
  for (const attr of attrParts) {
    const idx = attr.indexOf('=');
    if (idx === -1) {
      attributes[attr.toLowerCase()] = true;
    } else {
      attributes[attr.slice(0, idx).trim().toLowerCase()] = attr.slice(idx + 1).trim();
    }
  }

  return { name, value, attributes };
}

function looksLikeSessionToken(name: string): boolean {
  return /session|token|auth|sid|jwt/i.test(name);
}

export function analyzeCookie(cookie: ParsedCookie): CookieFinding[] {
  const findings: CookieFinding[] = [];
  const hasSecure = 'secure' in cookie.attributes;
  const hasHttpOnly = 'httponly' in cookie.attributes;
  const sameSite = typeof cookie.attributes.samesite === 'string' ? cookie.attributes.samesite.toLowerCase() : undefined;

  if (!hasSecure) {
    findings.push({
      severity: looksLikeSessionToken(cookie.name) ? 'warning' : 'info',
      message: 'Missing Secure — this cookie can be sent over plain HTTP, exposing it to network interception.',
    });
  }
  if (!hasHttpOnly) {
    findings.push({
      severity: looksLikeSessionToken(cookie.name) ? 'warning' : 'info',
      message: 'Missing HttpOnly — client-side JavaScript (including injected via XSS) can read this cookie.',
    });
  }
  if (sameSite === 'none' && !hasSecure) {
    findings.push({
      severity: 'warning',
      message: 'SameSite=None without Secure is rejected by current browsers and is a clear misconfiguration.',
    });
  }
  if (!sameSite) {
    findings.push({ severity: 'info', message: 'No SameSite attribute set — browsers default to Lax, but being explicit is clearer.' });
  }
  if (!('expires' in cookie.attributes) && !('max-age' in cookie.attributes)) {
    findings.push({ severity: 'info', message: 'No Expires/Max-Age — this is a session cookie, cleared when the browser closes.' });
  }
  for (const key of Object.keys(cookie.attributes)) {
    if (!KNOWN_ATTRIBUTES.has(key)) {
      findings.push({ severity: 'info', message: `Unrecognized attribute "${key}" — check for a typo.` });
    }
  }

  return findings;
}
