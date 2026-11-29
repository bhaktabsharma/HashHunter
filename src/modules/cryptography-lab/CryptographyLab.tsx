import { useState } from 'react';
import clsx from 'clsx';
import { AesPanel } from './AesPanel';
import { RsaPanel } from './RsaPanel';
import { HmacPanel } from './HmacPanel';
import { MiscTools } from './MiscTools';

type Tab = 'aes' | 'rsa' | 'hmac' | 'misc';

const TABS: { id: Tab; label: string }[] = [
  { id: 'aes', label: 'AES-GCM' },
  { id: 'rsa', label: 'RSA-OAEP' },
  { id: 'hmac', label: 'HMAC' },
  { id: 'misc', label: 'UUID & Key Tools' },
];

export function CryptographyLab() {
  const [tab, setTab] = useState<Tab>('aes');

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Cryptography Lab</h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Real symmetric and asymmetric encryption, message authentication, and key utilities —
          all via the browser's native Web Crypto API.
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
        {tab === 'aes' && <AesPanel />}
        {tab === 'rsa' && <RsaPanel />}
        {tab === 'hmac' && <HmacPanel />}
        {tab === 'misc' && <MiscTools />}
      </section>
    </div>
  );
}
