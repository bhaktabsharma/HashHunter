import { useState } from 'react';
import clsx from 'clsx';
import { ModeReferenceTable } from './ModeReferenceTable';
import { WordlistInspector } from './WordlistInspector';

type Tab = 'modes' | 'wordlist';

export function HashcatReference() {
  const [tab, setTab] = useState<Tab>('modes');

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Hashcat & Wordlist Reference</h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          A browsable hash-type/mode reference, and a local wordlist inspector. Command
          templates themselves live under Security Research Utilities → Command Generators.
        </p>
      </header>

      <div className="flex w-fit rounded-xl border border-black/5 p-1 dark:border-white/5">
        {(['modes', 'wordlist'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={clsx(
              'rounded-lg px-4 py-1.5 text-sm font-medium transition-colors',
              tab === t
                ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                : 'text-ink-secondary hover:bg-black/[0.03] dark:text-ink-secondary-dark',
            )}
          >
            {t === 'modes' ? 'Mode Reference' : 'Wordlist Inspector'}
          </button>
        ))}
      </div>

      <section className="glass-panel p-5">
        {tab === 'modes' && <ModeReferenceTable />}
        {tab === 'wordlist' && <WordlistInspector />}
      </section>
    </div>
  );
}
