import { describe, expect, it } from 'vitest';
import { analyzeHashes, parseHashLines } from '../algorithms/hashAnalysis';

describe('parseHashLines', () => {
  it('splits on newlines and trims whitespace', () => {
    expect(parseHashLines(' abc \n def \n\n ghi')).toEqual(['abc', 'def', 'ghi']);
  });

  it('takes only the first field of a CSV/TSV line', () => {
    expect(parseHashLines('5d41402abc4b2a76b9719d911017c592,hello')).toEqual([
      '5d41402abc4b2a76b9719d911017c592',
    ]);
  });
});

describe('analyzeHashes', () => {
  const sample = [
    'a9993e364706816aba3e25717850c26c9cd0d89d', // SHA-1("abc")
    'a9993e364706816aba3e25717850c26c9cd0d89d', // duplicate
    '5d41402abc4b2a76b9719d911017c592', // MD5("hello"), 32-char hex
    'not-a-hash',
  ].join('\n');

  const result = analyzeHashes(sample);

  it('counts total lines and unique entries correctly', () => {
    expect(result.totalLines).toBe(4);
    expect(result.uniqueCount).toBe(3);
    expect(result.duplicateCount).toBe(1);
  });

  it('flags the repeated hash as a duplicate with the right occurrence count', () => {
    const dup = result.entries.find((e) => e.hash.startsWith('a9993e36'));
    expect(dup?.isDuplicate).toBe(true);
    expect(dup?.occurrences).toBe(2);
  });

  it('separates hex-valid from non-hex entries', () => {
    expect(result.hexValidCount).toBe(2);
    expect(result.nonHexCount).toBe(1);
  });

  it('builds a length distribution that sums to the unique count', () => {
    const total = result.lengthDistribution.reduce((sum, b) => sum + b.count, 0);
    expect(total).toBe(result.uniqueCount);
  });

  it('builds a format distribution that sums to the unique count', () => {
    const total = result.formatDistribution.reduce((sum, b) => sum + b.count, 0);
    expect(total).toBe(result.uniqueCount);
  });
});
