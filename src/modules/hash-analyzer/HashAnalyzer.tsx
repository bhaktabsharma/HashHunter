import { useMemo, useRef, useState } from 'react';
import { ScanSearch, UploadCloud } from 'lucide-react';
import clsx from 'clsx';
import { analyzeHashes } from '../../algorithms/hashAnalysis';
import { CopyButton } from '../../components/common/CopyButton';
import { EmptyState } from '../../components/common/EmptyState';
import { downloadTextFile, toCsv } from '../../utils/download';
import { formatCount } from '../../utils/format';

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-black/5 bg-black/[0.015] px-4 py-3 dark:border-white/5 dark:bg-white/[0.02]">
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">{label}</p>
      <p className="mt-0.5 text-xl font-semibold">{value}</p>
    </div>
  );
}

function BarList({ title, buckets }: { title: string; buckets: { label: string; count: number; percent: number }[] }) {
  if (buckets.length === 0) return null;
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      <div className="space-y-1.5">
        {buckets.map((bucket) => (
          <div key={bucket.label} className="flex items-center gap-3 text-xs">
            <span className="w-32 shrink-0 truncate text-ink-secondary dark:text-ink-secondary-dark">
              {bucket.label}
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/5 dark:bg-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-blue-deep"
                style={{ width: `${Math.max(bucket.percent, 2)}%` }}
              />
            </div>
            <span className="w-16 shrink-0 text-right font-medium">
              {bucket.count} ({bucket.percent.toFixed(0)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HashAnalyzer() {
  const [input, setInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const result = useMemo(() => (input.trim() ? analyzeHashes(input) : null), [input]);

  function handleFile(file: File) {
    file.text().then((text) => setInput((prev) => (prev ? `${prev}\n${text}` : text)));
  }

  function exportCsv() {
    if (!result) return;
    const rows = [
      ['hash', 'occurrences', 'is_duplicate', 'length', 'is_hex', 'top_candidate', 'confidence'],
      ...result.entries.map((e) => [
        e.hash,
        String(e.occurrences),
        String(e.isDuplicate),
        String(e.identification.length),
        String(e.identification.isHex),
        e.topCandidate,
        e.identification.candidates[0]?.confidence ?? '',
      ]),
    ];
    downloadTextFile('hashhunter-analysis.csv', toCsv(rows), 'text/csv');
  }

  function exportDeduped() {
    if (!result) return;
    const unique = result.entries.map((e) => e.hash).sort();
    downloadTextFile('hashhunter-deduped.txt', unique.join('\n'));
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Hash Analyzer</h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Paste or import a list of hashes to deduplicate, group by likely format and profile
          the dataset. Everything runs in your browser.
        </p>
      </header>

      <section className="glass-panel space-y-3 p-5">
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={'One hash per line — plain TXT or simple "hash,plaintext" CSV exports both work.'}
          rows={6}
          className="mono-output w-full resize-y rounded-xl border border-black/5 bg-black/[0.02] p-3 outline-none focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03]"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary dark:text-ink-secondary-dark">
          <span>{result ? `${formatCount(result.totalLines)} line(s) parsed` : 'No input yet'}</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-3 py-1.5 font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
            >
              <UploadCloud size={13} /> Import TXT/CSV
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.csv,text/plain,text/csv"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) handleFile(file);
                event.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => setInput('')}
              className="rounded-lg border border-black/5 px-3 py-1.5 font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
            >
              Clear
            </button>
          </div>
        </div>
      </section>

      {!result ? (
        <EmptyState
          icon={ScanSearch}
          title="Nothing to analyze yet"
          description="Paste a list of hashes above, or import a file, to see duplicate counts, length/format distribution and per-hash candidates."
        />
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="Total lines" value={formatCount(result.totalLines)} />
            <StatCard label="Unique hashes" value={formatCount(result.uniqueCount)} />
            <StatCard label="Duplicates" value={formatCount(result.duplicateCount)} />
            <StatCard
              label="Hex-valid"
              value={`${formatCount(result.hexValidCount)} / ${formatCount(result.hexValidCount + result.nonHexCount)}`}
            />
          </section>

          <section className="glass-panel grid gap-6 p-5 md:grid-cols-2">
            <BarList title="Length distribution" buckets={result.lengthDistribution} />
            <BarList title="Likely format distribution" buckets={result.formatDistribution} />
          </section>

          <section className="glass-panel space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {formatCount(result.entries.length)} unique entries
              </h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={exportDeduped}
                  className="rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
                >
                  Export deduped TXT
                </button>
                <button
                  type="button"
                  onClick={exportCsv}
                  className="rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
                >
                  Export analysis CSV
                </button>
              </div>
            </div>
            <div className="max-h-96 space-y-1 overflow-y-auto">
              {result.entries.map((entry) => (
                <div
                  key={entry.hash}
                  className="flex flex-col gap-1 rounded-lg border border-black/5 px-3 py-2 sm:flex-row sm:items-center sm:justify-between dark:border-white/5"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="mono-output truncate text-xs">{entry.hash}</span>
                    {entry.isDuplicate && (
                      <span
                        className={clsx(
                          'shrink-0 rounded-full bg-brand-yellow-soft px-1.5 py-0.5 text-[10px] font-semibold text-ink-secondary dark:bg-brand-yellow/10',
                        )}
                      >
                        ×{entry.occurrences}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-xs text-ink-secondary dark:text-ink-secondary-dark">
                    <span>{entry.topCandidate}</span>
                    <CopyButton value={entry.hash} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
