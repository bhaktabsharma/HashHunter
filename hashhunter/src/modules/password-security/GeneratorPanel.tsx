import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import clsx from 'clsx';
import { generatePassphrase, generatePassword, type PasswordGeneratorOptions } from '../../crypto/generators';
import { CopyButton } from '../../components/common/CopyButton';
import { WORDLIST } from '../../data/wordlist';

type Mode = 'password' | 'passphrase';

export function GeneratorPanel() {
  const [mode, setMode] = useState<Mode>('password');

  const [options, setOptions] = useState<PasswordGeneratorOptions>({
    length: 20,
    useUpper: true,
    useLower: true,
    useDigits: true,
    useSymbols: true,
    excludeAmbiguous: false,
  });
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [wordCount, setWordCount] = useState(5);
  const [separator, setSeparator] = useState('-');
  const [capitalize, setCapitalize] = useState(true);
  const [includeNumber, setIncludeNumber] = useState(true);
  const [passphrase, setPassphrase] = useState('');
  const [passphraseBits, setPassphraseBits] = useState(0);

  function regeneratePassword(next: PasswordGeneratorOptions = options) {
    try {
      setPassword(generatePassword(next));
      setPasswordError(null);
    } catch (err) {
      setPassword('');
      setPasswordError(err instanceof Error ? err.message : 'Could not generate a password.');
    }
  }

  function regeneratePassphrase() {
    const result = generatePassphrase({ wordCount, separator, capitalize, includeNumber });
    setPassphrase(result.phrase);
    setPassphraseBits(result.bitsEstimate);
  }

  function updateOptions(patch: Partial<PasswordGeneratorOptions>) {
    const next = { ...options, ...patch };
    setOptions(next);
    regeneratePassword(next);
  }

  return (
    <div className="glass-panel space-y-5 p-5">
      <div className="flex w-fit rounded-xl border border-black/5 p-1 dark:border-white/5">
        {(['password', 'passphrase'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={clsx(
              'rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-colors',
              mode === m
                ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                : 'text-ink-secondary hover:bg-black/[0.03] dark:text-ink-secondary-dark',
            )}
          >
            {m}
          </button>
        ))}
      </div>

      {mode === 'password' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={passwordError ?? password}
              placeholder="Click generate…"
              className={clsx(
                'mono-output flex-1 rounded-xl border p-3 outline-none',
                passwordError
                  ? 'border-red-300 bg-red-50/60 text-red-600 dark:border-red-500/30 dark:bg-red-500/10'
                  : 'border-black/5 bg-black/[0.02] dark:border-white/5 dark:bg-white/[0.03]',
              )}
            />
            <CopyButton value={password} />
            <button
              type="button"
              onClick={() => regeneratePassword()}
              className="flex items-center gap-1.5 rounded-xl bg-brand-blue-deep px-3 py-3 text-sm font-medium text-white"
            >
              <RefreshCw size={14} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex items-center justify-between gap-3 text-sm">
              <span>Length</span>
              <input
                type="number"
                min={1}
                max={128}
                value={options.length}
                onChange={(event) => updateOptions({ length: Math.max(1, Number(event.target.value)) })}
                className="w-20 rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1 text-right outline-none dark:border-white/5 dark:bg-white/[0.03]"
              />
            </label>
            {[
              { key: 'useUpper' as const, label: 'Uppercase (A-Z)' },
              { key: 'useLower' as const, label: 'Lowercase (a-z)' },
              { key: 'useDigits' as const, label: 'Digits (0-9)' },
              { key: 'useSymbols' as const, label: 'Symbols (!@#…)' },
              { key: 'excludeAmbiguous' as const, label: 'Exclude ambiguous (0/O, 1/l/I)' },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={options[key]}
                  onChange={(event) => updateOptions({ [key]: event.target.checked })}
                  className="accent-brand-blue"
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={passphrase}
              placeholder="Click generate…"
              className="mono-output flex-1 rounded-xl border border-black/5 bg-black/[0.02] p-3 outline-none dark:border-white/5 dark:bg-white/[0.03]"
            />
            <CopyButton value={passphrase} />
            <button
              type="button"
              onClick={regeneratePassphrase}
              className="flex items-center gap-1.5 rounded-xl bg-brand-blue-deep px-3 py-3 text-sm font-medium text-white"
            >
              <RefreshCw size={14} />
            </button>
          </div>
          {passphrase && (
            <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
              ~{passphraseBits.toFixed(1)} bits estimated, drawn from a {WORDLIST.length}-word
              built-in list (this is HashHunter's own curated list, not the official EFF
              Diceware list).
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex items-center justify-between gap-3 text-sm">
              <span>Word count</span>
              <input
                type="number"
                min={1}
                max={20}
                value={wordCount}
                onChange={(event) => setWordCount(Math.max(1, Number(event.target.value)))}
                className="w-20 rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1 text-right outline-none dark:border-white/5 dark:bg-white/[0.03]"
              />
            </label>
            <label className="flex items-center justify-between gap-3 text-sm">
              <span>Separator</span>
              <input
                type="text"
                maxLength={3}
                value={separator}
                onChange={(event) => setSeparator(event.target.value)}
                className="w-20 rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1 text-right outline-none dark:border-white/5 dark:bg-white/[0.03]"
              />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={capitalize}
                onChange={(event) => setCapitalize(event.target.checked)}
                className="accent-brand-blue"
              />
              Capitalize each word
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={includeNumber}
                onChange={(event) => setIncludeNumber(event.target.checked)}
                className="accent-brand-blue"
              />
              Append a random number
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
