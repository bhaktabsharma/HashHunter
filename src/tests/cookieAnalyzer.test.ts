import { describe, expect, it } from 'vitest';
import { analyzeCookie, parseCookieString } from '../algorithms/cookieAnalyzer';

describe('parseCookieString', () => {
  it('parses name, value, and boolean/valued attributes', () => {
    const cookie = parseCookieString('session_id=abc123; Path=/; HttpOnly; Secure; SameSite=Lax');
    expect(cookie.name).toBe('session_id');
    expect(cookie.value).toBe('abc123');
    expect(cookie.attributes.path).toBe('/');
    expect(cookie.attributes.httponly).toBe(true);
    expect(cookie.attributes.secure).toBe(true);
    expect(cookie.attributes.samesite).toBe('Lax');
  });

  it('throws when the first segment has no "=" at all', () => {
    // Per the Set-Cookie grammar the first segment is always name=value —
    // "Path=/; Secure" is unambiguously a cookie literally named "Path",
    // not an attribute-only string, so that's not an error case. A first
    // segment with no "=" whatsoever is the actual invalid shape.
    expect(() => parseCookieString('justsometoken; Secure')).toThrow();
  });

  it('throws on empty input', () => {
    expect(() => parseCookieString('   ')).toThrow();
  });
});

describe('analyzeCookie', () => {
  it('warns when a session-like cookie is missing Secure and HttpOnly', () => {
    const cookie = parseCookieString('auth_token=xyz');
    const findings = analyzeCookie(cookie);
    expect(findings.some((f) => f.severity === 'warning' && /Secure/.test(f.message))).toBe(true);
    expect(findings.some((f) => f.severity === 'warning' && /HttpOnly/.test(f.message))).toBe(true);
  });

  it('flags SameSite=None without Secure as a warning', () => {
    const cookie = parseCookieString('tracking=1; SameSite=None');
    const findings = analyzeCookie(cookie);
    expect(findings.some((f) => /SameSite=None/.test(f.message))).toBe(true);
  });

  it('does not warn about a well-configured cookie beyond informational notes', () => {
    const cookie = parseCookieString('session_id=abc; Secure; HttpOnly; SameSite=Strict; Max-Age=3600');
    const findings = analyzeCookie(cookie);
    expect(findings.every((f) => f.severity === 'info')).toBe(true);
  });

  it('flags an unrecognized attribute', () => {
    const cookie = parseCookieString('a=b; Weird-Attr=1');
    const findings = analyzeCookie(cookie);
    expect(findings.some((f) => /Unrecognized attribute/.test(f.message))).toBe(true);
  });
});
