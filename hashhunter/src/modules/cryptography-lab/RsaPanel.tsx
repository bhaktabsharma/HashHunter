import { useState } from 'react';
import { AlertTriangle, Eye, EyeOff, KeyRound } from 'lucide-react';
import clsx from 'clsx';
import {
  decryptRsaOaep,
  encryptRsaOaep,
  generateRsaKeyPairPem,
  maxOaepPlaintextBytes,
  type RsaKeyPairPem,
  type RsaModulusLength,
} from '../../crypto/rsa';
import { CopyButton } from '../../components/common/CopyButton';

const MODULUS_OPTIONS: RsaModulusLength[] = [2048, 3072, 4096];

export function RsaPanel() {
  const [modulusLength, setModulusLength] = useState<RsaModulusLength>(2048);
  const [keyPair, setKeyPair] = useState<RsaKeyPairPem | null>(null);
  const [generating, setGenerating] = useState(false);
  const [showPrivate, setShowPrivate] = useState(false);

  const [publicKeyInput, setPublicKeyInput] = useState('');
  const [privateKeyInput, setPrivateKeyInput] = useState('');
  const [plaintext, setPlaintext] = useState('');
  const [ciphertext, setCiphertext] = useState('');
  const [decryptCiphertext, setDecryptCiphertext] = useState('');
  const [decrypted, setDecrypted] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setGenerating(true);
    setError(null);
    try {
      const result = await generateRsaKeyPairPem(modulusLength);
      setKeyPair(result);
      setPublicKeyInput(result.publicKeyPem);
      setPrivateKeyInput(result.privateKeyPem);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Key generation failed.');
    } finally {
      setGenerating(false);
    }
  }

  async function runEncrypt() {
    setError(null);
    try {
      setCiphertext(await encryptRsaOaep(publicKeyInput, plaintext));
    } catch (err) {
      setCiphertext('');
      setError(err instanceof Error ? err.message : 'Encryption failed.');
    }
  }

  async function runDecrypt() {
    setError(null);
    setDecrypted('');
    try {
      setDecrypted(await decryptRsaOaep(privateKeyInput, decryptCiphertext));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Decryption failed.');
    }
  }

  const maxBytes = maxOaepPlaintextBytes(modulusLength);
  const plaintextBytes = new TextEncoder().encode(plaintext).length;

  return (
    <div className="space-y-5">
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        Real RSA key generation and RSA-OAEP (SHA-256) encryption via{' '}
        <code className="mono-output">SubtleCrypto</code>. RSA-OAEP can only encrypt short
        messages directly — for anything larger, encrypt the data with AES-GCM and use RSA only
        to protect the AES key (hybrid encryption).
      </p>

      <div className="rounded-xl border border-black/5 p-4 dark:border-white/5">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <div className="flex rounded-lg border border-black/5 p-1 dark:border-white/5">
            {MODULUS_OPTIONS.map((len) => (
              <button
                key={len}
                type="button"
                onClick={() => setModulusLength(len)}
                className={clsx(
                  'rounded-md px-3 py-1 text-xs font-medium',
                  modulusLength === len
                    ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                    : 'text-ink-secondary dark:text-ink-secondary-dark',
                )}
              >
                {len}-bit
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void generate()}
            disabled={generating}
            className="flex items-center gap-1.5 rounded-lg bg-brand-blue-deep px-3 py-1.5 text-xs font-medium text-white disabled:opacity-60"
          >
            <KeyRound size={13} /> {generating ? 'Generating… (may take a few seconds)' : 'Generate key pair'}
          </button>
        </div>

        {keyPair && (
          <div className="space-y-3">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-semibold">Public key (share freely)</span>
                <CopyButton value={keyPair.publicKeyPem} />
              </div>
              <pre className="mono-output max-h-32 overflow-auto rounded-lg border border-black/5 bg-black/[0.02] p-2 text-[11px] dark:border-white/5 dark:bg-white/[0.03]">
                {keyPair.publicKeyPem}
              </pre>
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                  Private key — never share this
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setShowPrivate((v) => !v)}
                    className="rounded-lg border border-black/5 p-1 dark:border-white/5"
                  >
                    {showPrivate ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                  <CopyButton value={keyPair.privateKeyPem} />
                </div>
              </div>
              {showPrivate ? (
                <pre className="mono-output max-h-32 overflow-auto rounded-lg border border-red-200 bg-red-50/60 p-2 text-[11px] dark:border-red-500/20 dark:bg-red-500/10">
                  {keyPair.privateKeyPem}
                </pre>
              ) : (
                <div className="rounded-lg border border-black/5 bg-black/[0.02] p-2 text-[11px] text-ink-secondary dark:border-white/5 dark:bg-white/[0.03]">
                  Hidden — click the eye icon to reveal.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 rounded-xl border border-black/5 p-4 dark:border-white/5">
          <h3 className="text-sm font-semibold">Encrypt with a public key</h3>
          <textarea
            value={publicKeyInput}
            onChange={(event) => setPublicKeyInput(event.target.value)}
            placeholder="Paste a PEM public key…"
            rows={3}
            className="mono-output w-full resize-y rounded-lg border border-black/5 bg-black/[0.02] p-2 text-[11px] outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
          <textarea
            value={plaintext}
            onChange={(event) => setPlaintext(event.target.value)}
            placeholder="Plaintext…"
            rows={2}
            className="mono-output w-full resize-y rounded-lg border border-black/5 bg-black/[0.02] p-2 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
          <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
            {plaintextBytes} / {maxBytes} bytes max for a {modulusLength}-bit key
          </p>
          <button
            type="button"
            onClick={() => void runEncrypt()}
            disabled={!publicKeyInput || !plaintext}
            className="rounded-lg bg-brand-blue-deep px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
          >
            Encrypt
          </button>
          {ciphertext && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
                  Ciphertext (Base64)
                </span>
                <CopyButton value={ciphertext} />
              </div>
              <p className="mono-output break-all text-xs">{ciphertext}</p>
            </div>
          )}
        </div>

        <div className="space-y-2 rounded-xl border border-black/5 p-4 dark:border-white/5">
          <h3 className="text-sm font-semibold">Decrypt with a private key</h3>
          <textarea
            value={privateKeyInput}
            onChange={(event) => setPrivateKeyInput(event.target.value)}
            placeholder="Paste a PEM private key…"
            rows={3}
            className="mono-output w-full resize-y rounded-lg border border-black/5 bg-black/[0.02] p-2 text-[11px] outline-none dark:border-white/5 dark:bg-white/[0.03]"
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
            disabled={!privateKeyInput || !decryptCiphertext}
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
