import { describe, expect, it } from 'vitest';
import { diffPercentage } from '../modules/education/AvalancheDemo';

/**
 * The education module is almost entirely interactive React components
 * (live hashing, DOM input) rather than extractable pure logic — this is
 * the one pure helper worth a direct test. The components themselves were
 * verified via a successful typecheck/build and by tracing their logic
 * against the already-tested computeHash/generateRandomBytes functions
 * they call; this project has no component-rendering test setup (no
 * jsdom/Testing Library), consistent with how htmlEntityDecode is handled
 * elsewhere in this suite.
 */
describe('diffPercentage', () => {
  it('returns 0 for identical strings', () => {
    expect(diffPercentage('abcd', 'abcd')).toBe(0);
  });

  it('returns 100 when every character differs', () => {
    expect(diffPercentage('aaaa', 'bbbb')).toBe(100);
  });

  it('returns the correct partial percentage', () => {
    expect(diffPercentage('abcd', 'abcx')).toBe(25);
    expect(diffPercentage('aacc', 'abcx')).toBe(50);
  });

  it('returns 0 for strings of different lengths rather than throwing', () => {
    expect(diffPercentage('abc', 'abcd')).toBe(0);
  });

  it('returns 0 for empty strings', () => {
    expect(diffPercentage('', '')).toBe(0);
  });
});
