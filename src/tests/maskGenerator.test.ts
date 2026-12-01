import { describe, expect, it } from 'vitest';
import { buildUniformMask, generateMaskCandidates, maskSearchSpaceSize, parseMask } from '../algorithms/maskGenerator';

describe('parseMask', () => {
  it('expands ?l, ?u, ?d, ?s, ?a placeholders to their character sets', () => {
    expect(parseMask('?d')).toEqual(['0123456789']);
    expect(parseMask('?l')[0]).toBe('abcdefghijklmnopqrstuvwxyz');
  });

  it('treats non-placeholder characters as fixed literals', () => {
    expect(parseMask('a?db')).toEqual(['a', '0123456789', 'b']);
  });

  it('throws for an empty mask', () => {
    expect(() => parseMask('')).toThrow();
  });
});

describe('maskSearchSpaceSize', () => {
  it('computes the exact product of each position\'s charset size', () => {
    expect(maskSearchSpaceSize('?d?d')).toBe(100n);
    expect(maskSearchSpaceSize('?l?l?l')).toBe(26n ** 3n);
  });

  it('returns 1 for an all-literal mask', () => {
    expect(maskSearchSpaceSize('abc')).toBe(1n);
  });

  it('handles a mask large enough to exceed Number.MAX_SAFE_INTEGER without losing precision', () => {
    // CHARSETS.a = 26 lower + 26 upper + 10 digit + 26 symbols = 88 chars.
    const size = maskSearchSpaceSize('?a?a?a?a?a?a?a?a?a?a'); // 88^10, comfortably over 2^53
    expect(size).toBeGreaterThan(BigInt(Number.MAX_SAFE_INTEGER));
    expect(size).toBe(BigInt(88) ** BigInt(10));
  });
});

describe('buildUniformMask', () => {
  it('repeats the same placeholder for the requested length', () => {
    expect(buildUniformMask('d', 4)).toBe('?d?d?d?d');
  });

  it('throws for a non-positive length', () => {
    expect(() => buildUniformMask('l', 0)).toThrow();
  });
});

describe('generateMaskCandidates', () => {
  it('generates every combination for a small, fully-enumerable mask', () => {
    const candidates = Array.from(generateMaskCandidates('?d?d', 1000));
    expect(candidates).toHaveLength(100);
    expect(new Set(candidates).size).toBe(100); // all unique
    expect(candidates).toContain('00');
    expect(candidates).toContain('99');
  });

  it('respects the limit even when the search space is larger', () => {
    const candidates = Array.from(generateMaskCandidates('?l?l?l', 50));
    expect(candidates).toHaveLength(50);
  });

  it('produces candidates in a stable, reproducible counting order', () => {
    const first = Array.from(generateMaskCandidates('?d?d?d', 5));
    const second = Array.from(generateMaskCandidates('?d?d?d', 5));
    expect(first).toEqual(second);
    expect(first).toEqual(['000', '001', '002', '003', '004']);
  });

  it('includes fixed literal characters unchanged in every candidate', () => {
    const candidates = Array.from(generateMaskCandidates('go?d', 3));
    for (const c of candidates) {
      expect(c.startsWith('go')).toBe(true);
    }
  });
});
