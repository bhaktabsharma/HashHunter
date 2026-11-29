import { useState } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { computeHmac, verifyHmac, type HmacHashAlgorithm } from '../../crypto/hmac';
import { CopyButton } from '../../components/common/CopyButton';

const ALGORITHMS: HmacHashAlgorithm[] = ['SHA-256', 'SHA-384', 'SHA-512'];

export function HmacPanel() {
  const [message, setMessage] = useState('');
  const [key, setKey] = useState('');
  const [algorithm, setAlgorithm] = useState<HmacHashAlgorithm>('SHA-256');
  const [hmac, setHmac] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [verifyExpected, setVerifyExpected] = useState('');
  const [verifyResult, setVerifyResult] = useState<boolean | null>(null);

  async function generate() {
    setError(null);
    try {
      setHmac(await computeHmac(message, key, algorithm));
    } catch (err) {
      setHmac('');
      setError(err instanceof Error ? err.message : 'Could not compute HMAC.');
    }
  }

  async function verify() {
    setError(null);
    setVerifyResult(null);
    try {
      setVerifyResult(await verifyHmac(message, key, algorithm, verifyExpected));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not verify HMAC.');
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        Real HMAC via <code className="mono-output">SubtleCrypto.sign</code>/
        <code className="mono-output">verify</code> — verification uses the browser's
        constant-time comparison rather than comparing hex strings directly, which matters since
        HMAC checks are a classic timing-attack target.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">Message</span>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={2}
            className="mono-output w-full resize-y rounded-lg border border-black/5 bg-black/[0.02] p-2 outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">Key</span>
          <input
            value={key}
            onChange={(event) => setKey(event.target.value)}
            className="mono-output w-full rounded-lg border border-black/5 bg-black/[0.02] p-2 outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
        </label>
      </div>

      <div className="flex gap-1 rounded-lg border border-black/5 p-1 dark:border-white/5" style={{ width: 'fit-content' }}>
        {ALGORITHMS.map((alg) => (
          <button
            key={alg}
            type="button"
            onClick={() => setAlgorithm(alg)}
            className={`rounded-md px-3 py-1 text-xs font-medium ${
              algorithm === alg
                ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                : 'text-ink-secondary dark:text-ink-secondary-dark'
            }`}
          >
            HMAC-{alg}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => void generate()}
          disabled={!message || !key}
          className="rounded-lg bg-brand-blue-deep px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
        >
          Generate HMAC
        </button>
        {hmac && <CopyButton value={hmac} />}
      </div>
      {hmac && <p className="mono-output break-all rounded-lg bg-black/[0.02] p-2 text-sm dark:bg-white/[0.03]">{hmac}</p>}

      <div className="space-y-2 border-t border-black/5 pt-4 dark:border-white/5">
        <h3 className="text-sm font-semibold">Verify against an expected HMAC</h3>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={verifyExpected}
            onChange={(event) => setVerifyExpected(event.target.value)}
            placeholder="Expected HMAC (hex)"
            className="mono-output min-w-0 flex-1 rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
          <button
            type="button"
            onClick={() => void verify()}
            disabled={!message || !key || !verifyExpected}
            className="rounded-lg bg-brand-blue-deep px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
          >
            Verify
          </button>
          {verifyResult !== null && (
            <span
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                verifyResult
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400'
              }`}
            >
              {verifyResult ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
              {verifyResult ? 'Valid' : 'Invalid'}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
}
