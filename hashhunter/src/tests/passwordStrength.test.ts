import { describe, expect, it } from 'vitest';
import { analyzePasswordStrength, checkPolicy, DEFAULT_POLICY } from '../algorithms/passwordStrength';

describe('analyzePasswordStrength', () => {
  it('flags a known common password regardless of length', () => {
    const result = analyzePasswordStrength('password1');
    expect(result.findings.some((f) => f.type === 'common-password')).toBe(true);
    expect(result.label).toBe('very weak');
  });

  it('flags sequential letters and digits', () => {
    const result = analyzePasswordStrength('xyzabc123');
    expect(result.findings.some((f) => f.type === 'sequential-chars')).toBe(true);
    expect(result.findings.some((f) => f.type === 'sequential-digits')).toBe(true);
  });

  it('flags repeated-character runs', () => {
    const result = analyzePasswordStrength('aaaaaa1!');
    expect(result.findings.some((f) => f.type === 'repeated-char')).toBe(true);
  });

  it('flags keyboard-adjacency patterns', () => {
    const result = analyzePasswordStrength('qwerty99');
    expect(result.findings.some((f) => f.type === 'keyboard-pattern')).toBe(true);
  });

  it('computes a larger pool size as more character classes are used', () => {
    const lowerOnly = analyzePasswordStrength('abcdefgh');
    const mixed = analyzePasswordStrength('aB3$efgh');
    expect(mixed.classes.poolSize).toBeGreaterThan(lowerOnly.classes.poolSize);
  });

  it('rates a long, random-looking, multi-class password as strong or better', () => {
    const result = analyzePasswordStrength('xQ7#mK9$pL2@vR5!');
    expect(['strong', 'very strong']).toContain(result.label);
    expect(result.findings).toHaveLength(0);
  });

  it('handles an empty password without throwing', () => {
    const result = analyzePasswordStrength('');
    expect(result.bitsEstimate).toBe(0);
    expect(result.length).toBe(0);
  });
});

describe('checkPolicy', () => {
  it('reports every unmet requirement for a weak password', () => {
    const results = checkPolicy('short', DEFAULT_POLICY);
    expect(results.find((r) => r.id === 'length')?.met).toBe(false);
    expect(results.find((r) => r.id === 'upper')?.met).toBe(false);
    expect(results.find((r) => r.id === 'digit')?.met).toBe(false);
    expect(results.find((r) => r.id === 'symbol')?.met).toBe(false);
  });

  it('reports all requirements met for a compliant password', () => {
    const results = checkPolicy('Str0ng!Passw0rd', DEFAULT_POLICY);
    expect(results.every((r) => r.met)).toBe(true);
  });

  it('only includes requirements the policy actually asks for', () => {
    const results = checkPolicy('alllowercase', {
      minLength: 8,
      requireUpper: false,
      requireLower: true,
      requireDigit: false,
      requireSymbol: false,
    });
    expect(results.map((r) => r.id).sort()).toEqual(['length', 'lower']);
  });
});
