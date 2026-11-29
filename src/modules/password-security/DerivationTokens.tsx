import { useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import clsx from 'clsx';
import { deriveWithPbkdf2, type Pbkdf2HashAlgorithm } from '../../crypto/kdf';
import { generateRandomBytes, type RandomEncoding } from '../../crypto/generators';
import { CopyButton } from '../../components/common/CopyButton';

function RandomBytesGenerator({ title, description }: { title: string; description: string }) {
  const [byteLength, setByteLength] = useState(16);
  const [encoding, setEncoding] = useState<RandomEncoding>('hex');
  const [value, setValue] = useState('');

  function regenerate(len = byteLength, enc = encoding) {
    setValue(generateRandomBytes(len, enc));
  }

  return (
    <div className="glass-panel space-y-3 p-5">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">{description}</p>
      </div>
      <div className="flex items-center gap-2">
        <input
          readOnly
          value={value}
          placeholder="Click generate…"
          className="mono-output flex-1 rounded-xl border border-black/5 bg-black/[0.02] p-2.5 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
        />
        <CopyButton value={value} />
        <button
          type="button"
          onClick={() => regenerate()}
          className="flex items-center gap-1.5 rounded-xl bg-brand-blue-deep px-3 py-2.5 text-sm font-medium text-white"
        >
          <RefreshCw size={14} />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">Bytes</span>
          <input
            type="number"
            min={1}
            max={256}
            value={byteLength}
            onChange={(event) => {
              const next = Math.max(1, Number(event.target.value));
              setByteLength(next);
              regenerate(next, encoding);
            }}
            className="w-20 rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1 text-right outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
        </label>
        <div className="flex rounded-lg border border-black/5 p-0.5 dark:border-white/5">
          {(['hex', 'base64', 'base64url'] as RandomEncoding[]).map((enc) => (
            <button
              key={enc}
              type="button"
              onClick={() => {
                setEncoding(enc);
                regenerate(byteLength, enc);
              }}
              className={clsx(
                'rounded-md px-2.5 py-1 text-xs font-medium',
                encoding === enc
                  ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                  : 'text-ink-secondary dark:text-ink-secondary-dark',
              )}
            >
              {enc}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Pbkdf2Demo() {
  const [password, setPassword] = useState('');
  const [salt, setSalt] = useState('');
  const [iterations, setIterations] = useState(600_000);
  const [hash, setHash] = useState<Pbkdf2HashAlgorithm>('SHA-256');
  const [keyLength, setKeyLength] = useState(32);
  const [result, setResult] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    const start = performance.now();
    try {
      const derived = await deriveWithPbkdf2({ password, salt, iterations, hash, keyLength });
      setResult(derived);
      setElapsedMs(performance.now() - start);
    } catch (err) {
      setResult('');
      setError(err instanceof Error ? err.message : 'Derivation failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="glass-panel space-y-4 p-5">
      <div>
        <h3 className="text-sm font-semibold">PBKDF2 key derivation</h3>
        <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
          Runs the browser's real <code className="mono-output">SubtleCrypto.deriveBits</code>{' '}
          implementation — this is an actual derivation, not a simulated result. OWASP's current
          guidance (2024) recommends at least 600,000 iterations for PBKDF2-HMAC-SHA256.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">Password</span>
          <input
            type="text"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mono-output w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">Salt</span>
          <input
            type="text"
            value={salt}
            onChange={(event) => setSalt(event.target.value)}
            placeholder="Use a unique random salt per credential"
            className="mono-output w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">Iterations</span>
          <input
            type="number"
            min={1}
            value={iterations}
            onChange={(event) => setIterations(Math.max(1, Number(event.target.value)))}
            className="w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">Hash</span>
          <select
            value={hash}
            onChange={(event) => setHash(event.target.value as Pbkdf2HashAlgorithm)}
            className="w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
          >
            <option>SHA-256</option>
            <option>SHA-384</option>
            <option>SHA-512</option>
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">Output length (bytes)</span>
          <input
            type="number"
            min={1}
            max={64}
            value={keyLength}
            onChange={(event) => setKeyLength(Math.max(1, Number(event.target.value)))}
            className="w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
        </label>
      </div>

      <button
        type="button"
        onClick={() => void run()}
        disabled={!password || !salt || busy}
        className="rounded-lg bg-brand-blue-deep px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? 'Deriving…' : 'Derive key'}
      </button>

      {error && (
        <div className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-1 rounded-xl border border-black/5 bg-black/[0.015] p-3 dark:border-white/5 dark:bg-white/[0.02]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-ink-secondary dark:text-ink-secondary-dark">
              Derived key (hex)
            </p>
            <CopyButton value={result} />
          </div>
          <p className="mono-output break-all text-sm">{result}</p>
          {elapsedMs !== null && (
            <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
              Took {elapsedMs.toFixed(0)} ms on this device at {iterations.toLocaleString()} iterations —
              actual timing, not an estimate.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function DerivationTokens() {
  return (
    <div className="space-y-4">
      <Pbkdf2Demo />
      <div className="grid gap-4 md:grid-cols-2">
        <RandomBytesGenerator
          title="Salt generator"
          description="A random salt for use alongside a password hash — unique per credential, not secret."
        />
        <RandomBytesGenerator
          title="Secure token generator"
          description="A cryptographically random token (session IDs, API keys, etc.)."
        />
      </div>
    </div>
  );
}
