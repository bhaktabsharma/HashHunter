import { describe, expect, it } from 'vitest';
import { analyzeWordlist } from '../algorithms/wordlistAnalysis';

describe('analyzeWordlist', () => {
  // Non-blank lines: password, password, 123456, QWERTY, MixedCase1! (5
  // total). Unique: password(8), 123456(6), QWERTY(6), MixedCase1!(11) —
  // 4 unique, so 1 duplicate.
  const sample = ['password', 'password', '123456', 'QWERTY', 'MixedCase1!', ''].join('\n');
  const stats = analyzeWordlist(sample);

  it('counts total lines (excluding blanks) and unique/duplicate correctly', () => {
    expect(stats.totalLines).toBe(5);
    expect(stats.uniqueCount).toBe(4);
    expect(stats.duplicateCount).toBe(1);
  });

  it('computes min/max/average length over unique entries only', () => {
    expect(stats.minLength).toBe(6);
    expect(stats.maxLength).toBe(11);
    expect(stats.averageLength).toBeCloseTo((8 + 6 + 6 + 11) / 4, 5);
  });

  it('builds a length distribution that sums to the unique count', () => {
    const total = stats.lengthDistribution.reduce((sum, b) => sum + b.count, 0);
    expect(total).toBe(stats.uniqueCount);
  });

  it('classifies character classes correctly', () => {
    const stats2 = analyzeWordlist(['lower', 'UPPER', 'Mixed1', '12345', 'sym!bol'].join('\n'));
    // "sym!bol" is also all-lowercase (the "!" doesn't affect case
    // classification, which only looks at [a-z]/[A-Z]) — so allLowercase
    // counts both "lower" and "sym!bol".
    expect(stats2.characterClassCounts.allLowercase).toBe(2); // "lower", "sym!bol"
    expect(stats2.characterClassCounts.allUppercase).toBe(1); // "UPPER"
    expect(stats2.characterClassCounts.mixedCase).toBe(1); // "Mixed1"
    expect(stats2.characterClassCounts.containsDigit).toBe(2); // "Mixed1" and "12345"
    expect(stats2.characterClassCounts.containsSymbol).toBe(1); // "sym!bol"
  });

  it('lists only entries that actually repeat, sorted by count descending', () => {
    expect(stats.topWords).toHaveLength(1);
    expect(stats.topWords[0]).toEqual({ word: 'password', count: 2 });
  });

  it('handles an empty wordlist without throwing', () => {
    const empty = analyzeWordlist('');
    expect(empty.totalLines).toBe(0);
    expect(empty.uniqueCount).toBe(0);
    expect(empty.averageLength).toBe(0);
  });
});
