import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, EyeOff, XCircle } from 'lucide-react';
import clsx from 'clsx';
import { analyzePasswordStrength, checkPolicy, DEFAULT_POLICY, type StrengthLabel } from '../../algorithms/passwordStrength';

const LABEL_STYLES: Record<StrengthLabel, string> = {
  'very weak': 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  weak: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400',
  fair: 'bg-brand-yellow-soft text-ink-primary dark:bg-brand-yellow/15 dark:text-ink-primary-dark',
  strong: 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue',
  'very strong': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
};

const BAR_WIDTH: Record<StrengthLabel, string> = {
  'very weak': '15%',
  weak: '35%',
  fair: '55%',
  strong: '80%',
  'very strong': '100%',
};

export function StrengthAnalyzer() {
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);

  const result = useMemo(() => analyzePasswordStrength(password), [password]);
  const policyChecks = useMemo(() => checkPolicy(password, DEFAULT_POLICY), [password]);

  return (
    <div className="glass-panel space-y-5 p-5">
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Type a password to analyze…"
          autoComplete="off"
          spellCheck={false}
          className="mono-output w-full rounded-xl border border-black/5 bg-black/[0.02] p-3 pr-10 outline-none focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03]"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-secondary dark:text-ink-secondary-dark"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        Nothing you type here leaves your browser. This is a heuristic estimate, not a
        guarantee — it checks against a small sample list of known-weak passwords, not a
        comprehensive breach database.
      </p>

      {password.length > 0 && (
        <>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span
                className={clsx(
                  'rounded-full px-2.5 py-1 text-xs font-semibold capitalize',
                  LABEL_STYLES[result.label],
                )}
              >
                {result.label}
              </span>
              <span className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
                ~{result.bitsEstimate.toFixed(1)} bits estimated
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/5">
              <div
                className={clsx(
                  'h-full rounded-full transition-all',
                  result.label === 'very weak' && 'bg-red-500',
                  result.label === 'weak' && 'bg-orange-500',
                  result.label === 'fair' && 'bg-brand-yellow',
                  result.label === 'strong' && 'bg-brand-blue',
                  result.label === 'very strong' && 'bg-emerald-500',
                )}
                style={{ width: BAR_WIDTH[result.label] }}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-black/5 p-3 text-xs dark:border-white/5">
              <p className="mb-1 font-semibold">Search space</p>
              <p className="mono-output text-ink-secondary dark:text-ink-secondary-dark">
                {result.searchSpaceDescription}
              </p>
            </div>
            <div className="rounded-xl border border-black/5 p-3 text-xs dark:border-white/5">
              <p className="mb-1 font-semibold">Character classes used</p>
              <p className="text-ink-secondary dark:text-ink-secondary-dark">
                {[
                  result.classes.hasLower && 'lowercase',
                  result.classes.hasUpper && 'uppercase',
                  result.classes.hasDigit && 'digits',
                  result.classes.hasSymbol && 'symbols',
                ]
                  .filter(Boolean)
                  .join(', ') || 'none'}
              </p>
            </div>
          </div>

          {result.findings.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold">Pattern findings</p>
              {result.findings.map((finding, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-lg bg-brand-yellow-soft px-3 py-2 text-xs dark:bg-brand-yellow/10"
                >
                  <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                  <span>{finding.message}</span>
                </div>
              ))}
            </div>
          )}

          <div>
            <p className="mb-1.5 text-xs font-semibold">
              Policy checklist (min 12 chars, upper/lower/digit/symbol)
            </p>
            <div className="grid gap-1 sm:grid-cols-2">
              {policyChecks.map((req) => (
                <div key={req.id} className="flex items-center gap-1.5 text-xs">
                  {req.met ? (
                    <CheckCircle2 size={14} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle size={14} className="shrink-0 text-ink-secondary dark:text-ink-secondary-dark" />
                  )}
                  <span className={req.met ? '' : 'text-ink-secondary dark:text-ink-secondary-dark'}>
                    {req.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
