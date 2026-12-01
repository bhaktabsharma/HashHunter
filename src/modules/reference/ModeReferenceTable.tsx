import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { CRACKING_REFERENCE } from '../../data/crackingReference';
import { CopyButton } from '../../components/common/CopyButton';

export function ModeReferenceTable() {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return CRACKING_REFERENCE;
    return CRACKING_REFERENCE.filter(
      (e) => e.label.toLowerCase().includes(needle) || e.id.includes(needle) || String(e.hashcatMode).includes(needle),
    );
  }, [query]);

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary dark:text-ink-secondary-dark" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or mode number…"
          className="w-full rounded-lg border border-black/5 bg-black/[0.02] py-1.5 pl-8 pr-3 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
        />
      </div>

      <div className="space-y-2">
        {filtered.map((entry) => (
          <div key={entry.id} className="rounded-xl border border-black/5 p-3 dark:border-white/5">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold">{entry.label}</span>
              <span className="rounded-full bg-brand-blue-soft px-2 py-0.5 text-[11px] font-medium text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue">
                hashcat -m {entry.hashcatMode}
              </span>
              {entry.johnFormat ? (
                <span className="rounded-full bg-brand-yellow-soft px-2 py-0.5 text-[11px] font-medium dark:bg-brand-yellow/10">
                  john --format={entry.johnFormat}
                </span>
              ) : (
                <span className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] text-ink-secondary dark:bg-white/5 dark:text-ink-secondary-dark">
                  no fixed john format
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="mono-output truncate text-xs text-ink-secondary dark:text-ink-secondary-dark">
                {entry.exampleHash}
              </span>
              <CopyButton value={entry.exampleHash} />
            </div>
            {entry.notes && (
              <p className="mt-1.5 text-xs text-ink-secondary dark:text-ink-secondary-dark">{entry.notes}</p>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">No matching entry.</p>
        )}
      </div>
    </div>
  );
}
