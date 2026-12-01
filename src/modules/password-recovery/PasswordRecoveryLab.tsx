import { useState } from 'react';
import clsx from 'clsx';
import { ShieldAlert } from 'lucide-react';
import { DictionaryAttack } from './DictionaryAttack';
import { MaskBruteForce } from './MaskBruteForce';

type Tab = 'dictionary' | 'mask';

export function PasswordRecoveryLab() {
  const [tab, setTab] = useState<Tab>('dictionary');

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Password Recovery Lab</h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Authorized, offline, in-browser password recovery testing — dictionary and mask/
          brute-force attacks against hashes you're entitled to test.
        </p>
      </header>

      <div className="flex items-start gap-2 rounded-xl border border-brand-yellow/40 bg-brand-yellow-soft px-4 py-3 text-xs dark:border-brand-yellow/20 dark:bg-brand-yellow/10">
        <ShieldAlert size={16} className="mt-0.5 shrink-0" />
        <div>
          <p className="font-medium">For authorized testing and your own password recovery only.</p>
          <p className="mt-1 text-ink-secondary dark:text-ink-secondary-dark">
            Supported algorithms are limited to those this phase can test directly in the
            browser (MD5, SHA-1/2/3, BLAKE2/3). bcrypt, scrypt, and Argon2 aren't supported here
            — they're deliberately slow, which makes in-browser testing impractical; use the
            Hashcat/John command generators under Security Research Utilities to run those
            locally with proper tooling instead. Browser performance is nowhere near optimized
            GPU cracking — this is for small, bounded tests, not real-world attacks on strong
            passwords.
          </p>
        </div>
      </div>

      <div className="flex w-fit rounded-xl border border-black/5 p-1 dark:border-white/5">
        {(['dictionary', 'mask'] as Tab[]).map((t) => (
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
            {t === 'dictionary' ? 'Dictionary Attack' : 'Mask / Brute-force'}
          </button>
        ))}
      </div>

      <section className="glass-panel p-5">
        {tab === 'dictionary' && <DictionaryAttack />}
        {tab === 'mask' && <MaskBruteForce />}
      </section>
    </div>
  );
}
