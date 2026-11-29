import { useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, ScanSearch, UploadCloud } from 'lucide-react';
import { detectSecrets } from '../../algorithms/secretPatterns';
import { EmptyState } from '../../components/common/EmptyState';
import { CopyButton } from '../../components/common/CopyButton';
import { downloadTextFile, toCsv } from '../../utils/download';

export function SecretDetector() {
  const [text, setText] = useState('');
  const [reveal, setReveal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => (text ? detectSecrets(text) : []), [text]);

  function exportResults() {
    const rows = [
      ['pattern', 'line', 'masked_value', 'description'],
      ...matches.map((m) => [m.patternLabel, String(m.line), m.maskedValue, m.description]),
    ];
    downloadTextFile('hashhunter-secret-scan.csv', toCsv(rows), 'text/csv');
  }

  return (
    <div className="space-y-5">
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        Scans pasted text, logs, or source for shapes that commonly indicate secrets (API keys,
        tokens, private key blocks, credentials in URLs). This is pattern matching, not proof a
        match is live or valid — expect both false positives and misses. Matches are masked by
        default; export is masked too.
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-3 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
        >
          <UploadCloud size={13} /> Import file
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.log,.env,.js,.ts,.py,.json,text/plain"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) file.text().then(setText);
            event.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => setReveal((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-3 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
        >
          {reveal ? <EyeOff size={13} /> : <Eye size={13} />} {reveal ? 'Mask matches' : 'Reveal matches'}
        </button>
      </div>

      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Paste text, a log excerpt, or source code…"
        rows={8}
        className="mono-output w-full resize-y rounded-xl border border-black/5 bg-black/[0.02] p-3 text-xs outline-none focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03]"
      />

      {text.length === 0 ? (
        <EmptyState
          icon={ScanSearch}
          title="Nothing scanned yet"
          description="Paste or import text above to scan it for common secret/token shapes."
        />
      ) : matches.length === 0 ? (
        <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
          No known patterns matched. This doesn't guarantee the text is secret-free — only that
          nothing matched this tool's pattern list.
        </p>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">{matches.length} match(es)</h3>
            <button
              type="button"
              onClick={exportResults}
              className="rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
            >
              Export CSV (masked)
            </button>
          </div>
          {matches.map((match, i) => (
            <div key={i} className="rounded-xl border border-brand-yellow/40 bg-brand-yellow-soft px-3 py-2 text-xs dark:border-brand-yellow/20 dark:bg-brand-yellow/10">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="font-semibold">{match.patternLabel}</span>
                <span className="text-ink-secondary dark:text-ink-secondary-dark">Line {match.line}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="mono-output truncate">{reveal ? match.value : match.maskedValue}</span>
                <CopyButton value={match.value} />
              </div>
              <p className="mt-1 text-ink-secondary dark:text-ink-secondary-dark">{match.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
