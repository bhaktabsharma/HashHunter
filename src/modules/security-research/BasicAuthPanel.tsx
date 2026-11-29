import { useMemo, useState } from 'react';
import { AlertTriangle, Eye, EyeOff, KeyRound } from 'lucide-react';
import { decodeBasicAuth } from '../../algorithms/basicAuth';
import { CopyButton } from '../../components/common/CopyButton';
import { EmptyState } from '../../components/common/EmptyState';

export function BasicAuthPanel() {
  const [input, setInput] = useState('');
  const [reveal, setReveal] = useState(false);

  const result = useMemo(() => {
    if (!input.trim()) return null;
    try {
      return { ok: true as const, value: decodeBasicAuth(input) };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'Could not decode.' };
    }
  }, [input]);

  return (
    <div className="space-y-5">
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        Decodes an HTTP Basic Auth header value locally. Nothing here is transmitted or stored —
        be mindful pasting real credentials anywhere, including here.
      </p>
      <input
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Basic dXNlcjpwYXNz  (or just the Base64 part)"
        autoComplete="off"
        className="mono-output w-full rounded-xl border border-black/5 bg-black/[0.02] p-3 text-sm outline-none focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03]"
      />

      {!result ? (
        <EmptyState
          icon={KeyRound}
          title="Paste a Basic Auth value above"
          description='Accepts "Basic <base64>" or the base64 value alone.'
        />
      ) : !result.ok ? (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          {result.error}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-black/5 p-3 dark:border-white/5">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-secondary dark:text-ink-secondary-dark">Username</span>
              <CopyButton value={result.value.username} />
            </div>
            <p className="mono-output break-all text-sm">{result.value.username}</p>
          </div>
          <div className="rounded-xl border border-black/5 p-3 dark:border-white/5">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-secondary dark:text-ink-secondary-dark">Password</span>
              <div className="flex gap-1">
                <button type="button" onClick={() => setReveal((v) => !v)} className="rounded border border-black/5 p-1 dark:border-white/5">
                  {reveal ? <EyeOff size={12} /> : <Eye size={12} />}
                </button>
                <CopyButton value={result.value.password} />
              </div>
            </div>
            <p className="mono-output break-all text-sm">{reveal ? result.value.password : '•'.repeat(result.value.password.length)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
