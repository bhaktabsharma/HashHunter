/**
 * crackWorker.ts itself can't be imported directly in a Node test (it
 * references `self`/`postMessage`, which only exist in an actual worker
 * context). What actually matters for correctness — hashing candidates
 * and matching them against targets, for both dictionary+rules and mask
 * generation — lives in computeHash, applyRules, and
 * generateMaskCandidates, which this test drives directly, reproducing
 * the worker's core loop without the message-passing wrapper around it.
 */
import { describe, expect, it } from 'vitest';
import { computeHash } from '../crypto/hashAlgorithms';
import { applyRules } from '../algorithms/passwordRules';
import { generateMaskCandidates } from '../algorithms/maskGenerator';

const encoder = new TextEncoder();

describe('dictionary-attack core loop', () => {
  it('finds a known plaintext hidden among a wordlist, via the exact rule pipeline the worker uses', async () => {
    const secretPlaintext = 'Tr0ub4dor3';
    const targetHash = await computeHash('MD5', encoder.encode(secretPlaintext));

    const words = ['password', 'tr0ub4dor3', 'qwerty', 'letmein', 'dragon'];
    const rules: import('../algorithms/passwordRules').RuleId[] = ['as-is', 'capitalize'];

    let found: string | null = null;
    outer: for (const word of words) {
      for (const variant of applyRules(word, rules)) {
        const digest = await computeHash('MD5', encoder.encode(variant));
        if (digest === targetHash) {
          found = variant;
          break outer;
        }
      }
    }

    expect(found).toBe(secretPlaintext);
  });

  it('reports no match when the plaintext is not in the wordlist/rule space', async () => {
    const targetHash = await computeHash('MD5', encoder.encode('a-password-not-in-the-list-x7q'));
    const words = ['password', 'qwerty', 'letmein'];

    let found = false;
    for (const word of words) {
      for (const variant of applyRules(word, ['as-is', 'capitalize', 'append-digits-0-9'])) {
        if ((await computeHash('MD5', encoder.encode(variant))) === targetHash) found = true;
      }
    }
    expect(found).toBe(false);
  });
});

describe('mask-attack core loop', () => {
  it('finds a known short plaintext by exhaustive mask search', async () => {
    const secretPlaintext = 'ab12';
    const targetHash = await computeHash('SHA-256', encoder.encode(secretPlaintext));

    let found: string | null = null;
    for (const candidate of generateMaskCandidates('?l?l?d?d', 100_000)) {
      const digest = await computeHash('SHA-256', encoder.encode(candidate));
      if (digest === targetHash) {
        found = candidate;
        break;
      }
    }

    expect(found).toBe(secretPlaintext);
  }, 20000);

  it('respects the attempt cap and can legitimately miss a plaintext outside the capped range', async () => {
    // 'zz99' is the very LAST candidate in ?l?l?d?d's counting order, so a
    // cap of 10 attempts must not find it — this is the safety cap working
    // as intended, not a bug.
    const targetHash = await computeHash('MD5', encoder.encode('zz99'));
    let found = false;
    for (const candidate of generateMaskCandidates('?l?l?d?d', 10)) {
      if ((await computeHash('MD5', encoder.encode(candidate))) === targetHash) found = true;
    }
    expect(found).toBe(false);
  });
});
