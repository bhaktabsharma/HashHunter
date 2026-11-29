import { useMemo, useState } from 'react';
import { Fingerprint, Info } from 'lucide-react';
import clsx from 'clsx';
import { identifyHashBatch, type Confidence } from '../../algorithms/hashIdentification';
import { CopyButton } from '../../components/common/CopyButton';
import { EmptyState } from '../../components/common/EmptyState';
import { downloadTextFile, toCsv } from '../../utils/download';

const CONFIDENCE_STYLES: Record<Confidence, string> = {
  high: 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue',
  medium: 'bg-brand-yellow-soft text-ink-primary dark:bg-brand-yellow/10 dark:text-ink-primary-dark',
  low: 'bg-black/5 text-ink-secondary dark:bg-white/5 dark:text-ink-secondary-dark',
};

export function HashIdentifier() {
  const [input, setInput] = useState('');
  const results = useMemo(() => identifyHashBatch(input), [input]);

  function exportCsv() {
    const rows = [
      ['hash', 'length', 'is_hex', 'candidate', 'confidence', 'explanation'],
      ...results.flatMap((r) =>
        r.candidates.map((c) => [r.input, String(r.length), String(r.isHex), c.name, c.confidence, c.explanation]),
      ),
    ];
    downloadTextFile('hashhunter-identification.csv', toCsv(rows), 'text/csv');
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Hash Identifier</h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Paste one hash per line. Results are structural candidates, never a verified
          identification — many algorithms share the same length and character set.
        </p>
      </header>

      <section className="glass-panel space-y-3 p-5">
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={'5d41402abc4b2a76b9719d911017c592\n$2b$12$KIX/6kBwL6s2OZ8TzQxN0eY...'}
          rows={5}
          className="mono-output w-full resize-y rounded-xl border border-black/5 bg-black/[0.02] p-3 outline-none focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03]"
        />
        <div className="flex items-center justify-between text-xs text-ink-secondary dark:text-ink-secondary-dark">
          <span>{results.length} hash(es) parsed</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setInput('')}
              className="rounded-lg border border-black/5 px-3 py-1.5 font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={results.length === 0}
              onClick={exportCsv}
              className="rounded-lg border border-black/5 px-3 py-1.5 font-medium disabled:cursor-not-allowed disabled:opacity-40 hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
            >
              Export CSV
            </button>
          </div>
        </div>
      </section>

      {results.length === 0 ? (
        <EmptyState
          icon={Fingerprint}
          title="Nothing to identify yet"
          description="Paste one or more hashes above — common modular crypt formats (bcrypt, Argon2, SHA-crypt) are detected by structure, everything else by length and character set."
        />
      ) : (
        <div className="space-y-3">
          {results.map((result, index) => (
            <div key={index} className="glass-panel p-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="mono-output min-w-0 truncate text-sm">{result.input}</p>
                <CopyButton value={result.input} />
              </div>
              <p className="mb-3 text-xs text-ink-secondary dark:text-ink-secondary-dark">
                {result.length} characters · {result.isHex ? 'hexadecimal' : 'non-hexadecimal'}
              </p>
              <div className="space-y-1.5">
                {result.candidates.map((candidate, i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-1 rounded-xl border border-black/5 px-3 py-2 sm:flex-row sm:items-center sm:justify-between dark:border-white/5"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={clsx(
                          'rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize',
                          CONFIDENCE_STYLES[candidate.confidence],
                        )}
                      >
                        {candidate.confidence}
                      </span>
                      <span className="text-sm font-medium">{candidate.name}</span>
                    </div>
                    <span className="flex items-start gap-1 text-xs text-ink-secondary dark:text-ink-secondary-dark sm:max-w-sm sm:text-right">
                      <Info size={12} className="mt-0.5 shrink-0" />
                      {candidate.explanation}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
