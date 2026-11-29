import type { HashAlgorithmId } from '../crypto/hashAlgorithms';

export interface FileRecord {
  id: string;
  name: string;
  size: number;
  lastModified: number;
  hashes: Record<HashAlgorithmId, string>;
}

export interface DuplicateGroup {
  hash: string;
  algorithm: HashAlgorithmId;
  files: FileRecord[];
}

/**
 * Groups files that share the same digest under a chosen "primary"
 * algorithm. Two files are only flagged as duplicates if they match on
 * that one algorithm's output — this tool does not claim a file is a
 * byte-for-byte duplicate from a hash match alone (hash collisions are
 * theoretically possible, astronomically unlikely for SHA-2/3, but this
 * is still a probabilistic signal, not a bitwise comparison).
 */
export function findDuplicates(files: FileRecord[], primaryAlgorithm: HashAlgorithmId): DuplicateGroup[] {
  const groups = new Map<string, FileRecord[]>();
  for (const file of files) {
    const digest = file.hashes[primaryAlgorithm];
    if (!digest) continue;
    const bucket = groups.get(digest) ?? [];
    bucket.push(file);
    groups.set(digest, bucket);
  }
  return Array.from(groups.entries())
    .filter(([, bucket]) => bucket.length > 1)
    .map(([hash, bucket]) => ({ hash, algorithm: primaryAlgorithm, files: bucket }));
}

export type VerifyStatus = 'match' | 'mismatch' | 'unknown';

export function verifyChecksum(computed: string, expected: string): VerifyStatus {
  if (!expected.trim()) return 'unknown';
  return computed.toLowerCase() === expected.trim().toLowerCase() ? 'match' : 'mismatch';
}

export interface ManifestRow {
  name: string;
  size: number;
  lastModified: number;
  hashes: Partial<Record<HashAlgorithmId, string>>;
}

export function buildJsonManifest(rows: ManifestRow[]): string {
  return JSON.stringify(
    {
      generatedBy: 'HashHunter File Integrity',
      generatedAt: new Date().toISOString(),
      fileCount: rows.length,
      files: rows.map((r) => ({
        name: r.name,
        sizeBytes: r.size,
        lastModified: new Date(r.lastModified).toISOString(),
        hashes: r.hashes,
      })),
    },
    null,
    2,
  );
}
