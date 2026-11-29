import { useMemo, useState } from 'react';
import { AlertTriangle, Cookie, Info } from 'lucide-react';
import { analyzeCookie, parseCookieString } from '../../algorithms/cookieAnalyzer';
import { EmptyState } from '../../components/common/EmptyState';

export function CookieAnalyzerPanel() {
  const [input, setInput] = useState('');

  const result = useMemo(() => {
    if (!input.trim()) return null;
    try {
      const cookie = parseCookieString(input);
      return { ok: true as const, cookie, findings: analyzeCookie(cookie) };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'Could not parse.' };
    }
  }, [input]);

  return (
    <div className="space-y-5">
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        Parses a <code className="mono-output">Set-Cookie</code>-style string and flags
        attributes worth checking. This is static inspection of the text you paste, not a live
        request — a finding here means "worth checking," never "confirmed vulnerable."
      </p>
      <input
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="session_id=abc123; Path=/; HttpOnly; SameSite=Lax"
        className="mono-output w-full rounded-xl border border-black/5 bg-black/[0.02] p-3 text-sm outline-none focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03]"
      />

      {!result ? (
        <EmptyState
          icon={Cookie}
          title="Paste a cookie string above"
          description="Include attributes after the first name=value pair, separated by semicolons."
        />
      ) : !result.ok ? (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          {result.error}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl border border-black/5 p-3 text-sm dark:border-white/5">
            <p>
              <span className="font-semibold">{result.cookie.name}</span> = {result.cookie.value}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Object.entries(result.cookie.attributes).map(([key, value]) => (
                <span key={key} className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] dark:bg-white/5">
                  {key}
                  {value !== true ? `=${value}` : ''}
                </span>
              ))}
              {Object.keys(result.cookie.attributes).length === 0 && (
                <span className="text-xs text-ink-secondary dark:text-ink-secondary-dark">No attributes set.</span>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            {result.findings.map((finding, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 rounded-lg px-3 py-2 text-xs ${
                  finding.severity === 'warning'
                    ? 'bg-brand-yellow-soft dark:bg-brand-yellow/10'
                    : 'bg-black/[0.02] dark:bg-white/[0.03]'
                }`}
              >
                {finding.severity === 'warning' ? (
                  <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                ) : (
                  <Info size={13} className="mt-0.5 shrink-0" />
                )}
                {finding.message}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
