import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { decodeJwt, extractTimeClaims, verifyJwtSignature, SUPPORTED_VERIFY_ALGORITHMS } from '../../algorithms/jwt';
import { CopyButton } from '../../components/common/CopyButton';
import { EmptyState } from '../../components/common/EmptyState';

export function JwtInspector() {
  const [token, setToken] = useState('');
  const [secretOrKey, setSecretOrKey] = useState('');
  const [verifyResult, setVerifyResult] = useState<{ verified: boolean; reason: string } | null>(null);
  const [verifying, setVerifying] = useState(false);

  const decoded = useMemo(() => {
    if (!token.trim()) return null;
    try {
      return { ok: true as const, value: decodeJwt(token) };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'Could not decode token.' };
    }
  }, [token]);

  const timeClaims = decoded?.ok ? extractTimeClaims(decoded.value.payload) : [];
  const alg = decoded?.ok && typeof decoded.value.header.alg === 'string' ? decoded.value.header.alg : undefined;

  async function runVerify() {
    setVerifying(true);
    try {
      setVerifyResult(await verifyJwtSignature(token, secretOrKey));
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        Decoding a JWT's header and payload needs no key and proves nothing about
        authenticity — anyone can create a JWT with any payload. Only the signature check below,
        given the right secret/key, tells you whether a token is genuine.
      </p>

      <textarea
        value={token}
        onChange={(event) => setToken(event.target.value)}
        placeholder="Paste a JWT (header.payload.signature)…"
        rows={3}
        className="mono-output w-full resize-y rounded-xl border border-black/5 bg-black/[0.02] p-3 text-xs outline-none focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03]"
      />

      {!decoded && (
        <EmptyState
          icon={Clock}
          title="Paste a JWT to decode it"
          description="Header and payload decode instantly; signature verification needs a secret or public key below."
        />
      )}

      {decoded && !decoded.ok && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          {decoded.error}
        </div>
      )}

      {decoded?.ok && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-black/5 p-3 dark:border-white/5">
              <div className="mb-1 flex items-center justify-between">
                <h3 className="text-xs font-semibold">Header</h3>
                <CopyButton value={JSON.stringify(decoded.value.header, null, 2)} />
              </div>
              <pre className="mono-output max-h-48 overflow-auto text-xs">
                {JSON.stringify(decoded.value.header, null, 2)}
              </pre>
            </div>
            <div className="rounded-xl border border-black/5 p-3 dark:border-white/5">
              <div className="mb-1 flex items-center justify-between">
                <h3 className="text-xs font-semibold">Payload</h3>
                <CopyButton value={JSON.stringify(decoded.value.payload, null, 2)} />
              </div>
              <pre className="mono-output max-h-48 overflow-auto text-xs">
                {JSON.stringify(decoded.value.payload, null, 2)}
              </pre>
            </div>
          </div>

          {timeClaims.length > 0 && (
            <div className="space-y-1">
              <h3 className="text-xs font-semibold">Time claims</h3>
              {timeClaims.map((claim) => (
                <div key={claim.claim} className="flex items-center gap-2 text-xs">
                  <Clock size={12} className="text-ink-secondary dark:text-ink-secondary-dark" />
                  <span className="font-mono font-medium">{claim.claim}</span>
                  <span>{claim.iso}</span>
                  <span
                    className={
                      claim.claim === 'exp' && claim.relativeToNow === 'past'
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-ink-secondary dark:text-ink-secondary-dark'
                    }
                  >
                    ({claim.relativeToNow}
                    {claim.claim === 'exp' && claim.relativeToNow === 'past' ? ' — expired' : ''})
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2 rounded-xl border border-black/5 p-4 dark:border-white/5">
            <h3 className="text-sm font-semibold">Verify signature</h3>
            {alg && !SUPPORTED_VERIFY_ALGORITHMS.includes(alg as (typeof SUPPORTED_VERIFY_ALGORITHMS)[number]) && (
              <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
                This token uses <span className="font-mono">{alg}</span>, which isn't one of the
                algorithms this tool can verify ({SUPPORTED_VERIFY_ALGORITHMS.join(', ')}).
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={secretOrKey}
                onChange={(event) => setSecretOrKey(event.target.value)}
                placeholder={alg?.startsWith('RS') ? 'Public key (PEM)…' : 'Shared secret…'}
                className="mono-output min-w-0 flex-1 rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 text-xs outline-none dark:border-white/5 dark:bg-white/[0.03]"
              />
              <button
                type="button"
                onClick={() => void runVerify()}
                disabled={!secretOrKey || verifying}
                className="rounded-lg bg-brand-blue-deep px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
              >
                {verifying ? 'Verifying…' : 'Verify'}
              </button>
            </div>
            {verifyResult && (
              <div
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                  verifyResult.verified
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400'
                }`}
              >
                {verifyResult.verified ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                {verifyResult.reason}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
