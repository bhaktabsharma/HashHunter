import { useMemo, useRef, useState } from 'react';
import { FileText, UploadCloud } from 'lucide-react';
import { analyzeWordlist } from '../../algorithms/wordlistAnalysis';
import { EmptyState } from '../../components/common/EmptyState';
import { formatCount } from '../../utils/format';

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-black/5 bg-black/[0.015] px-3 py-2 dark:border-white/5 dark:bg-white/[0.02]">
      <p className="text-[11px] text-ink-secondary dark:text-ink-secondary-dark">{label}</p>
      <p className="text-lg font-semibold">{value}</p>
    </div>
  );
}

export function WordlistInspector() {
  const [input, setInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stats = useMemo(() => (input.trim() ? analyzeWordlist(input) : null), [input]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Paste or import a wordlist to see duplicate counts, length distribution, character
          class breakdown, and the most repeated entries.
        </span>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-black/5 px-3 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
        >
          <UploadCloud size={13} /> Import
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,text/plain"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) file.text().then(setInput);
            event.target.value = '';
          }}
        />
      </div>

      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder={'password\n123456\nqwerty\n…'}
        rows={6}
        className="mono-output w-full resize-y rounded-xl border border-black/5 bg-black/[0.02] p-3 text-xs outline-none focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03]"
      />

      {!stats ? (
        <EmptyState icon={FileText} title="No wordlist yet" description="Paste or import a wordlist above to see its statistics." />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Total lines" value={formatCount(stats.totalLines)} />
            <Stat label="Unique" value={formatCount(stats.uniqueCount)} />
            <Stat label="Duplicates" value={formatCount(stats.duplicateCount)} />
            <Stat label="Avg length" value={stats.averageLength.toFixed(1)} />
            <Stat label="Min length" value={stats.minLength} />
            <Stat label="Max length" value={stats.maxLength} />
            <Stat label="Contains digit" value={formatCount(stats.characterClassCounts.containsDigit)} />
            <Stat label="Contains symbol" value={formatCount(stats.characterClassCounts.containsSymbol)} />
          </div>

          {stats.topWords.length > 0 && (
            <div className="rounded-xl border border-black/5 p-4 dark:border-white/5">
              <h3 className="mb-2 text-sm font-semibold">Most repeated entries</h3>
              <div className="space-y-1">
                {stats.topWords.map((w) => (
                  <div key={w.word} className="flex items-center justify-between text-xs">
                    <span className="mono-output truncate">{w.word}</span>
                    <span className="text-ink-secondary dark:text-ink-secondary-dark">×{w.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
