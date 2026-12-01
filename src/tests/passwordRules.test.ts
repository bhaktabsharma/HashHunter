import { describe, expect, it } from 'vitest';
import { applyRules, estimateRuleExpansion, RULES } from '../algorithms/passwordRules';

describe('applyRules', () => {
  it('returns the word unchanged when no rules are selected', () => {
    expect(applyRules('hello', [])).toEqual(['hello']);
  });

  it('applies case transformations correctly', () => {
    const variants = applyRules('Hello', ['lowercase', 'uppercase', 'capitalize']);
    expect(variants).toContain('hello');
    expect(variants).toContain('HELLO');
    expect(variants).toContain('Hello');
  });

  it('appends every digit 0-9 exactly once', () => {
    const variants = applyRules('pass', ['append-digits-0-9']);
    for (let d = 0; d <= 9; d += 1) {
      expect(variants).toContain(`pass${d}`);
    }
    expect(variants).toHaveLength(10);
  });

  it('applies leet-speak substitution to every matching character, not just the first', () => {
    // Both 's' characters in "password" map to '$', so the result is
    // "p@$$w0rd" — a partial substitution would be the actual bug here.
    const variants = applyRules('password', ['leet-speak']);
    expect(variants).toContain('p@$$w0rd');
  });

  it('de-duplicates identical variants from overlapping rules', () => {
    // 'lowercase' and 'as-is' produce the same output for an already-lowercase word.
    const variants = applyRules('alreadylower', ['as-is', 'lowercase']);
    expect(variants).toEqual(['alreadylower']);
  });

  it('combines multiple rules into their union of variants', () => {
    const variants = applyRules('word', ['as-is', 'uppercase', 'append-common-symbols']);
    expect(variants).toContain('word');
    expect(variants).toContain('WORD');
    expect(variants).toContain('word!');
    expect(variants).toContain('word@');
  });
});

describe('estimateRuleExpansion', () => {
  it('returns the raw word count when no rules are selected', () => {
    expect(estimateRuleExpansion(100, [])).toBe(100);
  });

  it('sums each selected rule\'s multiplier', () => {
    const expected = 50 * (1 + 10); // as-is (1) + append-digits-0-9 (10)
    expect(estimateRuleExpansion(50, ['as-is', 'append-digits-0-9'])).toBe(expected);
  });

  it('every rule listed in RULES has a positive multiplier', () => {
    expect(RULES.every((r) => r.multiplier > 0)).toBe(true);
  });
});
