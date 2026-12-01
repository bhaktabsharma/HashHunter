/**
 * Hashcat-style mask candidate generation: ?l (a-z), ?u (A-Z), ?d (0-9),
 * ?s (common symbols), ?a (all of the above). Brute-force over a single
 * charset and length is just a mask of that charset repeated `length`
 * times — the same generator covers both, which is why the UI presents
 * them as one tool.
 *
 * Candidates are produced one at a time via a generator (mixed-radix
 * counting), not materialized as an array — the search space can be
 * astronomically large, and a caller-supplied maxAttempts bound (enforced
 * by the caller, not here) is what keeps this safe to run.
 */

export const CHARSETS: Record<string, string> = {
  l: 'abcdefghijklmnopqrstuvwxyz',
  u: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  d: '0123456789',
  s: '!@#$%^&*()-_=+[]{};:,.<>/?',
};
CHARSETS.a = CHARSETS.l + CHARSETS.u + CHARSETS.d + CHARSETS.s;

export function parseMask(mask: string): string[] {
  const positions: string[] = [];
  for (let i = 0; i < mask.length; i += 1) {
    if (mask[i] === '?' && i + 1 < mask.length && CHARSETS[mask[i + 1]]) {
      positions.push(CHARSETS[mask[i + 1]]);
      i += 1;
    } else {
      // A literal character fixed at this position.
      positions.push(mask[i]);
    }
  }
  if (positions.length === 0) throw new Error('Mask must contain at least one position.');
  return positions;
}

/** Exact search-space size as a BigInt — a plain number would lose
 * precision or overflow well before any mask long enough to matter. */
export function maskSearchSpaceSize(mask: string): bigint {
  const positions = parseMask(mask);
  return positions.reduce((total, charset) => total * BigInt(charset.length), 1n);
}

export function buildUniformMask(charsetKey: keyof typeof CHARSETS, length: number): string {
  if (length < 1) throw new Error('Length must be at least 1.');
  return `?${charsetKey}`.repeat(length);
}

/** Yields candidates in mixed-radix counting order, up to `limit` of them. */
export function* generateMaskCandidates(mask: string, limit: number): Generator<string> {
  const positions = parseMask(mask);
  const indices = new Array(positions.length).fill(0);
  let produced = 0;

  while (produced < limit) {
    yield indices.map((idx, pos) => positions[pos][idx]).join('');
    produced += 1;

    let carry = positions.length - 1;
    while (carry >= 0) {
      indices[carry] += 1;
      if (indices[carry] < positions[carry].length) break;
      indices[carry] = 0;
      carry -= 1;
    }
    if (carry < 0) break; // exhausted the entire search space
  }
}
