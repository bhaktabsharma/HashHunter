import { useState } from 'react';
import clsx from 'clsx';
import { JwtInspector } from './JwtInspector';
import { SecretDetector } from './SecretDetector';
import { HashFormatParserPanel } from './HashFormatParserPanel';
import { CookieAnalyzerPanel } from './CookieAnalyzerPanel';
import { BasicAuthPanel } from './BasicAuthPanel';
import { CommandGeneratorPanel } from './CommandGeneratorPanel';

type Tab = 'jwt' | 'secrets' | 'hashformat' | 'cookie' | 'basicauth' | 'commands';

const TABS: { id: Tab; label: string }[] = [
  { id: 'jwt', label: 'JWT Inspector' },
  { id: 'secrets', label: 'Secret Detector' },
  { id: 'hashformat', label: 'Hash Format Parser' },
  { id: 'cookie', label: 'Cookie Analyzer' },
  { id: 'basicauth', label: 'Basic Auth Decoder' },
  { id: 'commands', label: 'Command Generators' },
];

export function SecurityResearch() {
  const [tab, setTab] = useState<Tab>('jwt');

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Security Research Utilities</h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Utilities for bug bounty testing and research: JWT inspection, secret-pattern
          scanning, structured hash parsing, cookie attribute review, Basic Auth decoding, and
          cracking command templates.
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

      <section className="glass-panel p-5">
        {tab === 'jwt' && <JwtInspector />}
        {tab === 'secrets' && <SecretDetector />}
        {tab === 'hashformat' && <HashFormatParserPanel />}
        {tab === 'cookie' && <CookieAnalyzerPanel />}
        {tab === 'basicauth' && <BasicAuthPanel />}
        {tab === 'commands' && <CommandGeneratorPanel />}
      </section>
    </div>
  );
}
