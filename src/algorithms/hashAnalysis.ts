import { identifyHash, type IdentificationResult } from './hashIdentification';

export interface HashAnalysisEntry {
  hash: string;
  occurrences: number;
  isDuplicate: boolean;
  identification: IdentificationResult;
  /** The identifier's first (highest-confidence) candidate name. */
  topCandidate: string;
}

export interface DistributionBucket {
  label: string;
  count: number;
  percent: number;
}

export interface HashAnalysisResult {
  totalLines: number;
  uniqueCount: number;
  duplicateCount: number;
  hexValidCount: number;
  nonHexCount: number;
  lengthDistribution: DistributionBucket[];
  formatDistribution: DistributionBucket[];
  entries: HashAnalysisEntry[];
}

/**
 * Splits raw pasted or imported text into one candidate hash per line.
 * Accepts plain TXT (one hash per line) and simple CSV/TSV exports where the
 * hash is the first field — a common shape for exported hash dumps
 * ("hash,plaintext" or "hash:salt"). Everything after the first comma or
 * tab on a line is ignored for identification purposes; colon-separated
 * salt suffixes are kept, since several prefix rules in hashIdentification
 * rely on them.
 */
export function parseHashLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.split(/[,\t]/)[0]?.trim() ?? '')
    .filter(Boolean);
}

function buildDistribution(counts: Map<string, number>, total: number): DistributionBucket[] {
  return Array.from(counts.entries())
    .map(([label, count]) => ({ label, count, percent: total === 0 ? 0 : (count / total) * 100 }))
    .sort((a, b) => b.count - a.count);
}

export function analyzeHashes(raw: string): HashAnalysisResult {
  const lines = parseHashLines(raw);
  const occurrenceMap = new Map<string, number>();
  for (const line of lines) {
    occurrenceMap.set(line, (occurrenceMap.get(line) ?? 0) + 1);
  }

  const lengthCounts = new Map<string, number>();
  const formatCounts = new Map<string, number>();
  let hexValidCount = 0;
  let nonHexCount = 0;

  const entries: HashAnalysisEntry[] = Array.from(occurrenceMap.entries()).map(
    ([hash, occurrences]) => {
      const identification = identifyHash(hash);
      const topCandidate = identification.candidates[0]?.name ?? 'Unrecognized format';

      lengthCounts.set(String(identification.length), (lengthCounts.get(String(identification.length)) ?? 0) + 1);
      formatCounts.set(topCandidate, (formatCounts.get(topCandidate) ?? 0) + 1);
      if (identification.isHex) hexValidCount += 1;
      else nonHexCount += 1;

      return {
        hash,
        occurrences,
        isDuplicate: occurrences > 1,
        identification,
        topCandidate,
      };
    },
  );

  // Sort by occurrence count (most duplicated first), then alphabetically.
  entries.sort((a, b) => b.occurrences - a.occurrences || a.hash.localeCompare(b.hash));

  const uniqueCount = occurrenceMap.size;
  const duplicateCount = lines.length - uniqueCount;

  return {
    totalLines: lines.length,
    uniqueCount,
    duplicateCount,
    hexValidCount,
    nonHexCount,
    lengthDistribution: buildDistribution(lengthCounts, uniqueCount).map((b) => ({
      ...b,
      label: `${b.label} chars`,
    })),
    formatDistribution: buildDistribution(formatCounts, uniqueCount),
    entries,
  };
}
