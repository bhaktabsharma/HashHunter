import { describe, expect, it } from 'vitest';
import { findDuplicates, verifyChecksum, buildJsonManifest, type FileRecord } from '../algorithms/fileIntegrity';

function makeFile(name: string, sha256: string): FileRecord {
  return {
    id: name,
    name,
    size: 100,
    lastModified: Date.now(),
    hashes: { 'SHA-256': sha256 } as FileRecord['hashes'],
  };
}

describe('findDuplicates', () => {
  it('groups files that share a digest under the chosen algorithm', () => {
    const files = [makeFile('a.txt', 'abc123'), makeFile('b.txt', 'abc123'), makeFile('c.txt', 'def456')];
    const groups = findDuplicates(files, 'SHA-256');
    expect(groups).toHaveLength(1);
    expect(groups[0].files.map((f) => f.name).sort()).toEqual(['a.txt', 'b.txt']);
  });

  it('returns no groups when every digest is unique', () => {
    const files = [makeFile('a.txt', 'abc123'), makeFile('b.txt', 'def456')];
    expect(findDuplicates(files, 'SHA-256')).toHaveLength(0);
  });
});

describe('verifyChecksum', () => {
  it('matches case-insensitively', () => {
    expect(verifyChecksum('ABC123', 'abc123')).toBe('match');
  });

  it('reports a mismatch for different values', () => {
    expect(verifyChecksum('abc123', 'def456')).toBe('mismatch');
  });

  it('reports unknown when nothing was entered to compare against', () => {
    expect(verifyChecksum('abc123', '   ')).toBe('unknown');
  });
});

describe('buildJsonManifest', () => {
  it('produces valid, parseable JSON including every file', () => {
    const json = buildJsonManifest([
      { name: 'a.txt', size: 10, lastModified: 0, hashes: { 'SHA-256': 'abc' } },
    ]);
    const parsed = JSON.parse(json);
    expect(parsed.fileCount).toBe(1);
    expect(parsed.files[0].name).toBe('a.txt');
    expect(parsed.files[0].hashes['SHA-256']).toBe('abc');
  });
});
