import { describe, expect, it } from 'vitest';
import { identifyHash, identifyHashBatch } from '../algorithms/hashIdentification';

describe('identifyHash', () => {
  it('recognizes a bcrypt hash by its modular crypt prefix with high confidence', () => {
    const result = identifyHash('$2b$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW');
    expect(result.candidates[0].name).toBe('bcrypt');
    expect(result.candidates[0].confidence).toBe('high');
  });

  it('treats a genuine 32-char hex digest as ambiguous between MD5 and NTLM', () => {
    const result = identifyHash('5d41402abc4b2a76b9719d911017c59e');
    const names = result.candidates.map((c) => c.name);
    expect(result.isHex).toBe(true);
    expect(names).toContain('MD5');
    expect(names).toContain('NTLM');
    // Never claim certainty when multiple algorithms share this width.
    expect(result.candidates.every((c) => c.confidence !== 'high')).toBe(true);
  });

  it('gives SHA-1 high confidence at 40 hex characters', () => {
    const result = identifyHash('aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d');
    expect(result.candidates[0].name).toBe('SHA-1');
    expect(result.candidates[0].confidence).toBe('high');
  });

  it('flags non-hex, unrecognized input instead of guessing', () => {
    const result = identifyHash('not-a-hash-at-all!!');
    expect(result.isHex).toBe(false);
    expect(result.candidates[0].name).toBe('Unrecognized format');
  });
});

describe('identifyHashBatch', () => {
  it('parses one result per non-empty line', () => {
    const results = identifyHashBatch('a9993e364706816aba3e25717850c26c9cd0d89\n\nabc\n');
    expect(results).toHaveLength(2);
  });
});
