import { useState } from 'react';
import clsx from 'clsx';
import { StrengthAnalyzer } from './StrengthAnalyzer';
import { GeneratorPanel } from './GeneratorPanel';
import { DerivationTokens } from './DerivationTokens';
import { StorageComparison } from './StorageComparison';

type Tab = 'strength' | 'generator' | 'derivation' | 'reference';

const TABS: { id: Tab; label: string }[] = [
  { id: 'strength', label: 'Strength Analyzer' },
  { id: 'generator', label: 'Generator' },
  { id: 'derivation', label: 'Derivation & Tokens' },
  { id: 'reference', label: 'Storage Reference' },
];

export function PasswordSecurityLab() {
  const [tab, setTab] = useState<Tab>('strength');

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Password Security Lab</h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Analyze password strength, generate strong passwords/passphrases, and explore key
          derivation — all locally.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={clsx(
              'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              tab === t.id
                ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                : 'border border-black/5 text-ink-secondary hover:bg-black/[0.03] dark:border-white/5 dark:text-ink-secondary-dark dark:hover:bg-white/[0.04]',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <section>
        {tab === 'strength' && <StrengthAnalyzer />}
        {tab === 'generator' && <GeneratorPanel />}
        {tab === 'derivation' && <DerivationTokens />}
        {tab === 'reference' && <StorageComparison />}
      </section>
    </div>
  );
}
