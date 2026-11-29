import { useState } from 'react';
import { AlertTriangle, KeyRound, RefreshCw } from 'lucide-react';
import clsx from 'clsx';
import {
  decryptAesGcm,
  deriveAesKeyFromPassword,
  encryptAesGcm,
  exportAesKeyRaw,
  generateAesKey,
  importAesKeyRaw,
} from '../../crypto/aes';
import { generateRandomBytes } from '../../crypto/generators';
import { CopyButton } from '../../components/common/CopyButton';

type KeyMode = 'random' | 'password';

export function AesPanel() {
  const [keyMode, setKeyMode] = useState<KeyMode>('random');
  const [keyBase64, setKeyBase64] = useState('');
  const [password, setPassword] = useState('');
  const [salt, setSalt] = useState(() => generateRandomBytes(16, 'base64'));
  const [cryptoKey, setCryptoKey] = useState<CryptoKey | null>(null);
  const [keyError, setKeyError] = useState<string | null>(null);

  const [plaintext, setPlaintext] = useState('');
  const [iv, setIv] = useState('');
  const [ciphertext, setCiphertext] = useState('');
  const [decryptIv, setDecryptIv] = useState('');
  const [decryptCiphertext, setDecryptCiphertext] = useState('');
  const [decrypted, setDecrypted] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function setupKey() {
    setKeyError(null);
    try {
      if (keyMode === 'random') {
        const key = await generateAesKey();
        setCryptoKey(key);
        setKeyBase64(await exportAesKeyRaw(key));
      } else {
        const key = await deriveAesKeyFromPassword(password, salt);
        setCryptoKey(key);
        setKeyBase64(await exportAesKeyRaw(key));
      }
    } catch (err) {
      setCryptoKey(null);
      setKeyError(err instanceof Error ? err.message : 'Could not set up the key.');
    }
  }

  async function importExistingKey() {
    setKeyError(null);
    try {
      setCryptoKey(await importAesKeyRaw(keyBase64));
    } catch (err) {
      setCryptoKey(null);
      setKeyError(err instanceof Error ? err.message : 'Could not import this key.');
    }
  }

  async function runEncrypt() {
    setError(null);
    if (!cryptoKey) {
      setError('Set up or import a key first.');
      return;
    }
    try {
      const result = await encryptAesGcm(cryptoKey, plaintext);
      setIv(result.ivBase64);
      setCiphertext(result.ciphertextBase64);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Encryption failed.');
    }
  }

  async function runDecrypt() {
    setError(null);
    setDecrypted('');
    if (!cryptoKey) {
      setError('Set up or import a key first.');
      return;
    }
    try {
      setDecrypted(await decryptAesGcm(cryptoKey, decryptIv, decryptCiphertext));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Decryption failed.');
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        AES-256-GCM via the browser's real <code className="mono-output">SubtleCrypto</code>{' '}
        implementation — an authenticated cipher: tampered ciphertext or the wrong key/IV makes
        decryption fail loudly rather than return garbage.
      </p>

      <div className="rounded-xl border border-black/5 p-4 dark:border-white/5">
        <div className="mb-3 flex w-fit rounded-lg border border-black/5 p-1 dark:border-white/5">
          {(['random', 'password'] as KeyMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setKeyMode(m)}
              className={clsx(
                'rounded-md px-3 py-1 text-xs font-medium capitalize',
                keyMode === m
                  ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                  : 'text-ink-secondary dark:text-ink-secondary-dark',
              )}
            >
              {m === 'random' ? 'Random key' : 'From password'}
            </button>
          ))}
        </div>

        {keyMode === 'password' && (
          <div className="mb-3 grid gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              className="mono-output rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={salt}
                onChange={(event) => setSalt(event.target.value)}
                placeholder="Salt (Base64)"
                className="mono-output min-w-0 flex-1 rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
              />
              <button
                type="button"
                onClick={() => setSalt(generateRandomBytes(16, 'base64'))}
                title="Generate new salt"
                className="rounded-lg border border-black/5 px-2 dark:border-white/5"
              >
                <RefreshCw size={13} />
              </button>
            </div>
            <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark sm:col-span-2">
              PBKDF2-SHA256, 600,000 iterations. Keep the salt alongside the ciphertext — it's
              not secret, but you need the same salt to re-derive the same key.
            </p>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            readOnly={keyMode === 'random'}
            value={keyBase64}
            onChange={(event) => setKeyBase64(event.target.value)}
            placeholder="Key (Base64)…"
            className="mono-output min-w-0 flex-1 rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
          <CopyButton value={keyBase64} />
          <button
            type="button"
            onClick={() => void setupKey()}
            className="flex items-center gap-1.5 rounded-lg bg-brand-blue-deep px-3 py-1.5 text-xs font-medium text-white"
          >
            <KeyRound size={13} /> {keyMode === 'random' ? 'Generate' : 'Derive'}
          </button>
          {keyMode === 'random' && (
            <button
              type="button"
              onClick={() => void importExistingKey()}
              className="rounded-lg border border-black/5 px-3 py-1.5 text-xs font-medium dark:border-white/5"
            >
              Use pasted key
            </button>
          )}
        </div>
        {keyError && <p className="mt-2 text-xs text-red-600 dark:text-red-400">{keyError}</p>}
        {cryptoKey && !keyError && (
          <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">Key ready.</p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 rounded-xl border border-black/5 p-4 dark:border-white/5">
          <h3 className="text-sm font-semibold">Encrypt</h3>
          <textarea
            value={plaintext}
            onChange={(event) => setPlaintext(event.target.value)}
            placeholder="Plaintext…"
            rows={3}
            className="mono-output w-full resize-y rounded-lg border border-black/5 bg-black/[0.02] p-2 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
          <button
            type="button"
            onClick={() => void runEncrypt()}
            disabled={!plaintext}
            className="rounded-lg bg-brand-blue-deep px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
          >
            Encrypt
          </button>
          {ciphertext && (
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-secondary dark:text-ink-secondary-dark">IV</span>
                <CopyButton value={iv} />
              </div>
              <p className="mono-output break-all">{iv}</p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-secondary dark:text-ink-secondary-dark">Ciphertext</span>
                <CopyButton value={ciphertext} />
              </div>
              <p className="mono-output break-all">{ciphertext}</p>
            </div>
          )}
        </div>

        <div className="space-y-2 rounded-xl border border-black/5 p-4 dark:border-white/5">
          <h3 className="text-sm font-semibold">Decrypt</h3>
          <input
            value={decryptIv}
            onChange={(event) => setDecryptIv(event.target.value)}
            placeholder="IV (Base64)"
            className="mono-output w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
          <textarea
            value={decryptCiphertext}
            onChange={(event) => setDecryptCiphertext(event.target.value)}
            placeholder="Ciphertext (Base64)…"
            rows={2}
            className="mono-output w-full resize-y rounded-lg border border-black/5 bg-black/[0.02] p-2 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
          <button
            type="button"
            onClick={() => void runDecrypt()}
            disabled={!decryptCiphertext || !decryptIv}
            className="rounded-lg bg-brand-blue-deep px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
          >
            Decrypt
          </button>
          {decrypted && (
            <div className="rounded-lg bg-emerald-50 p-2 text-sm dark:bg-emerald-500/10">
              <p className="mono-output break-all">{decrypted}</p>
            </div>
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
