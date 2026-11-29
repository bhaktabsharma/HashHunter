import { describe, expect, it } from 'vitest';
import { generatePassphrase, generatePassword, generateRandomBytes } from '../crypto/generators';
import { WORDLIST } from '../data/wordlist';

describe('generatePassword', () => {
  it('produces a password of the requested length', () => {
    const pw = generatePassword({
      length: 24,
      useUpper: true,
      useLower: true,
      useDigits: true,
      useSymbols: true,
      excludeAmbiguous: false,
    });
    expect(pw).toHaveLength(24);
  });

  it('includes at least one character from every selected class', () => {
    for (let i = 0; i < 30; i += 1) {
      const pw = generatePassword({
        length: 12,
        useUpper: true,
        useLower: true,
        useDigits: true,
        useSymbols: true,
        excludeAmbiguous: false,
      });
      expect(pw).toMatch(/[A-Z]/);
      expect(pw).toMatch(/[a-z]/);
      expect(pw).toMatch(/[0-9]/);
      expect(pw).toMatch(/[^A-Za-z0-9]/);
    }
  });

  it('respects a single selected character class', () => {
    const pw = generatePassword({
      length: 16,
      useUpper: false,
      useLower: true,
      useDigits: false,
      useSymbols: false,
      excludeAmbiguous: false,
    });
    expect(pw).toMatch(/^[a-z]+$/);
  });

  it('excludes ambiguous characters when asked', () => {
    for (let i = 0; i < 20; i += 1) {
      const pw = generatePassword({
        length: 40,
        useUpper: true,
        useLower: true,
        useDigits: true,
        useSymbols: false,
        excludeAmbiguous: true,
      });
      expect(pw).not.toMatch(/[0O1lI|]/);
    }
  });

  it('throws if no character type is selected', () => {
    expect(() =>
      generatePassword({
        length: 10,
        useUpper: false,
        useLower: false,
        useDigits: false,
        useSymbols: false,
        excludeAmbiguous: false,
      }),
    ).toThrow();
  });

  it('throws if length is too short to fit every required class', () => {
    expect(() =>
      generatePassword({
        length: 2,
        useUpper: true,
        useLower: true,
        useDigits: true,
        useSymbols: true,
        excludeAmbiguous: false,
      }),
    ).toThrow();
  });

  it('produces different output across calls (not hardcoded)', () => {
    const a = generatePassword({ length: 20, useUpper: true, useLower: true, useDigits: true, useSymbols: true, excludeAmbiguous: false });
    const b = generatePassword({ length: 20, useUpper: true, useLower: true, useDigits: true, useSymbols: true, excludeAmbiguous: false });
    expect(a).not.toBe(b);
  });
});

describe('generatePassphrase', () => {
  it('produces the requested number of words joined by the separator', () => {
    const { phrase } = generatePassphrase({ wordCount: 5, separator: '-', capitalize: false, includeNumber: false });
    expect(phrase.split('-')).toHaveLength(5);
  });

  it('only uses words from the built-in word list', () => {
    const { phrase } = generatePassphrase({ wordCount: 6, separator: '-', capitalize: false, includeNumber: false });
    for (const word of phrase.split('-')) {
      expect(WORDLIST).toContain(word);
    }
  });

  it('capitalizes each word when asked', () => {
    const { phrase } = generatePassphrase({ wordCount: 4, separator: '-', capitalize: true, includeNumber: false });
    for (const word of phrase.split('-')) {
      expect(word[0]).toBe(word[0].toUpperCase());
    }
  });

  it('appends a trailing number when asked', () => {
    const { phrase } = generatePassphrase({ wordCount: 4, separator: '-', capitalize: false, includeNumber: true });
    const parts = phrase.split('-');
    expect(parts).toHaveLength(5);
    expect(parts[4]).toMatch(/^[0-9]+$/);
  });

  it('computes bits estimate from the actual wordlist size, not a hardcoded number', () => {
    const { bitsEstimate } = generatePassphrase({ wordCount: 1, separator: '-', capitalize: false, includeNumber: false });
    expect(bitsEstimate).toBeCloseTo(Math.log2(WORDLIST.length), 5);
  });
});

describe('generateRandomBytes', () => {
  it('produces the correct hex length for the requested byte count', () => {
    expect(generateRandomBytes(16, 'hex')).toHaveLength(32);
  });

  it('produces base64url output with no padding or unsafe characters', () => {
    const token = generateRandomBytes(32, 'base64url');
    expect(token).not.toMatch(/[+/=]/);
  });

  it('produces different output across calls', () => {
    expect(generateRandomBytes(16, 'hex')).not.toBe(generateRandomBytes(16, 'hex'));
  });

  it('throws for a non-positive byte length', () => {
    expect(() => generateRandomBytes(0, 'hex')).toThrow();
  });
});
