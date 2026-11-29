import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyButton } from '../../components/common/CopyButton';

function UuidGenerator() {
  const [uuids, setUuids] = useState<string[]>([]);
  const [count, setCount] = useState(5);

  function generate() {
    setUuids(Array.from({ length: count }, () => crypto.randomUUID()));
  }

  return (
    <div className="space-y-3 rounded-xl border border-black/5 p-4 dark:border-white/5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">UUID generator (v4)</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(event) => setCount(Math.max(1, Number(event.target.value)))}
            className="w-16 rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1 text-right text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
          <button
            type="button"
            onClick={generate}
            className="flex items-center gap-1.5 rounded-lg bg-brand-blue-deep px-3 py-1.5 text-xs font-medium text-white"
          >
            <RefreshCw size={13} /> Generate
          </button>
        </div>
      </div>
      {uuids.length > 0 && (
        <div className="space-y-1">
          {uuids.map((id) => (
            <div key={id} className="flex items-center justify-between gap-2 rounded-lg bg-black/[0.02] px-2 py-1 dark:bg-white/[0.03]">
              <span className="mono-output text-sm">{id}</span>
              <CopyButton value={id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface PemInfo {
  label: string;
  byteLength: number;
  looksLikeDerSequence: boolean;
}

function inspectPem(pem: string): PemInfo | null {
  const headerMatch = pem.match(/-----BEGIN ([^-]+)-----/);
  if (!headerMatch) return null;
  const body = pem
    .replace(/-----BEGIN [^-]+-----/, '')
    .replace(/-----END [^-]+-----/, '')
    .replace(/\s+/g, '');
  try {
    const binary = atob(body);
    return {
      label: headerMatch[1].trim(),
      byteLength: binary.length,
      looksLikeDerSequence: binary.charCodeAt(0) === 0x30,
    };
  } catch {
    return null;
  }
}

function KeyFormatInspector() {
  const [input, setInput] = useState('');
  const info = input.trim() ? inspectPem(input) : null;

  return (
    <div className="space-y-3 rounded-xl border border-black/5 p-4 dark:border-white/5">
      <h3 className="text-sm font-semibold">Key format inspector</h3>
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        Paste a PEM block to see its declared type and basic structural shape. This is a
        lightweight sanity check (PEM header + DER framing), not a full ASN.1 parse or a claim
        that the key material itself is valid.
      </p>
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="-----BEGIN PUBLIC KEY-----…"
        rows={4}
        className="mono-output w-full resize-y rounded-lg border border-black/5 bg-black/[0.02] p-2 text-[11px] outline-none dark:border-white/5 dark:bg-white/[0.03]"
      />
      {input.trim() && (
        <div className="rounded-lg bg-black/[0.02] p-3 text-xs dark:bg-white/[0.03]">
          {info ? (
            <ul className="space-y-1">
              <li>
                <span className="text-ink-secondary dark:text-ink-secondary-dark">Declared type: </span>
                <span className="font-medium">{info.label}</span>
              </li>
              <li>
                <span className="text-ink-secondary dark:text-ink-secondary-dark">Decoded size: </span>
                <span className="font-medium">{info.byteLength} bytes</span>
              </li>
              <li>
                <span className="text-ink-secondary dark:text-ink-secondary-dark">Starts with a DER SEQUENCE tag: </span>
                <span className="font-medium">{info.looksLikeDerSequence ? 'yes' : 'no — may not be valid DER'}</span>
              </li>
            </ul>
          ) : (
            <p className="text-red-600 dark:text-red-400">
              Doesn't look like a PEM block (missing header/footer or invalid Base64 body).
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function MiscTools() {
  return (
    <div className="space-y-4">
      <UuidGenerator />
      <KeyFormatInspector />
    </div>
  );
}
