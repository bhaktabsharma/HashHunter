export interface WordlistStats {
  totalLines: number;
  uniqueCount: number;
  duplicateCount: number;
  averageLength: number;
  minLength: number;
  maxLength: number;
  lengthDistribution: { length: number; count: number }[];
  topWords: { word: string; count: number }[];
  characterClassCounts: {
    allLowercase: number;
    allUppercase: number;
    containsDigit: number;
    containsSymbol: number;
    mixedCase: number;
  };
}

export function analyzeWordlist(raw: string): WordlistStats {
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const counts = new Map<string, number>();
  for (const line of lines) counts.set(line, (counts.get(line) ?? 0) + 1);

  const unique = Array.from(counts.keys());
  const lengths = unique.map((w) => w.length);
  const lengthCounts = new Map<number, number>();
  for (const len of lengths) lengthCounts.set(len, (lengthCounts.get(len) ?? 0) + 1);

  const classCounts = { allLowercase: 0, allUppercase: 0, containsDigit: 0, containsSymbol: 0, mixedCase: 0 };
  for (const word of unique) {
    const hasLower = /[a-z]/.test(word);
    const hasUpper = /[A-Z]/.test(word);
    if (hasLower && !hasUpper) classCounts.allLowercase += 1;
    if (hasUpper && !hasLower) classCounts.allUppercase += 1;
    if (hasLower && hasUpper) classCounts.mixedCase += 1;
    if (/[0-9]/.test(word)) classCounts.containsDigit += 1;
    if (/[^a-zA-Z0-9]/.test(word)) classCounts.containsSymbol += 1;
  }

  const topWords = Array.from(counts.entries())
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word, count]) => ({ word, count }));

  return {
    totalLines: lines.length,
    uniqueCount: unique.length,
    duplicateCount: lines.length - unique.length,
    averageLength: unique.length ? lengths.reduce((a, b) => a + b, 0) / unique.length : 0,
    minLength: lengths.length ? Math.min(...lengths) : 0,
    maxLength: lengths.length ? Math.max(...lengths) : 0,
    lengthDistribution: Array.from(lengthCounts.entries())
      .map(([length, count]) => ({ length, count }))
      .sort((a, b) => a.length - b.length),
    topWords,
    characterClassCounts: classCounts,
  };
}
