import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeftRight, Binary as BinaryIcon } from 'lucide-react';
import clsx from 'clsx';
import {
  base64Decode,
  base64Encode,
  base64UrlDecode,
  base64UrlEncode,
  binaryDecode,
  binaryEncode,
  caesarDecode,
  caesarEncode,
  hexDecode,
  hexEncode,
  htmlEntityDecode,
  htmlEntityEncode,
  rot13,
  urlDecode,
  urlEncode,
  xorDecode,
  xorEncode,
} from '../../algorithms/encoding';
import { CopyButton } from '../../components/common/CopyButton';

type Direction = 'encode' | 'decode';

interface Operation {
  id: string;
  label: string;
  run: (input: string, direction: Direction, param: string) => string;
  /** Operations that are their own inverse (no separate decode step). */
  selfInverse?: boolean;
  param?: { label: string; type: 'number' | 'text'; defaultValue: string; placeholder?: string };
}

const OPERATIONS: Operation[] = [
  {
    id: 'base64',
    label: 'Base64',
    run: (input, direction) => (direction === 'encode' ? base64Encode(input) : base64Decode(input)),
  },
  {
    id: 'base64url',
    label: 'Base64URL',
    run: (input, direction) =>
      direction === 'encode' ? base64UrlEncode(input) : base64UrlDecode(input),
  },
  {
    id: 'hex',
    label: 'Hexadecimal',
    run: (input, direction) => (direction === 'encode' ? hexEncode(input) : hexDecode(input)),
  },
  {
    id: 'binary',
    label: 'Binary',
    run: (input, direction) => (direction === 'encode' ? binaryEncode(input) : binaryDecode(input)),
  },
  {
    id: 'url',
    label: 'URL',
    run: (input, direction) => (direction === 'encode' ? urlEncode(input) : urlDecode(input)),
  },
  {
    id: 'html',
    label: 'HTML Entities',
    run: (input, direction) =>
      direction === 'encode' ? htmlEntityEncode(input) : htmlEntityDecode(input),
  },
  {
    id: 'rot13',
    label: 'ROT13',
    selfInverse: true,
    run: (input) => rot13(input),
  },
  {
    id: 'caesar',
    label: 'Caesar Cipher',
    param: { label: 'Shift', type: 'number', defaultValue: '3' },
    run: (input, direction, param) => {
      const shift = Number(param);
      if (!Number.isInteger(shift)) throw new Error('Shift must be a whole number.');
      return direction === 'encode' ? caesarEncode(input, shift) : caesarDecode(input, shift);
    },
  },
  {
    id: 'xor',
    label: 'XOR',
    param: { label: 'Key', type: 'text', defaultValue: '', placeholder: 'secret key' },
    run: (input, direction, param) =>
      direction === 'encode' ? xorEncode(input, param) : xorDecode(input, param),
  },
];

export function EncodingLab() {
  const [operationId, setOperationId] = useState(OPERATIONS[0].id);
  const [direction, setDirection] = useState<Direction>('encode');
  const [input, setInput] = useState('');
  const [param, setParam] = useState('');

  const operation = useMemo(
    () => OPERATIONS.find((o) => o.id === operationId) ?? OPERATIONS[0],
    [operationId],
  );

  const { output, error } = useMemo(() => {
    if (!input) return { output: '', error: null as string | null };
    try {
      return {
        output: operation.run(input, direction, param || operation.param?.defaultValue || ''),
        error: null as string | null,
      };
    } catch (err) {
      return { output: '', error: err instanceof Error ? err.message : 'Could not process input.' };
    }
  }, [input, operation, direction, param]);

  function selectOperation(id: string) {
    setOperationId(id);
    const next = OPERATIONS.find((o) => o.id === id);
    setParam(next?.param?.defaultValue ?? '');
  }

  function swap() {
    if (error || operation.selfInverse) return;
    setInput(output);
    setDirection((d) => (d === 'encode' ? 'decode' : 'encode'));
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Encoding Lab</h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Encode and decode between common text representations. These are reversible
          transforms, not encryption — see the Cryptography Lab for confidentiality.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {OPERATIONS.map((op) => (
          <button
            key={op.id}
            type="button"
            onClick={() => selectOperation(op.id)}
            className={clsx(
              'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              operation.id === op.id
                ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                : 'border border-black/5 text-ink-secondary hover:bg-black/[0.03] dark:border-white/5 dark:text-ink-secondary-dark dark:hover:bg-white/[0.04]',
            )}
          >
            {op.label}
          </button>
        ))}
      </div>

      <section className="glass-panel space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-3">
          {!operation.selfInverse && (
            <div className="flex w-fit rounded-xl border border-black/5 p-1 dark:border-white/5">
              {(['encode', 'decode'] as Direction[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDirection(d)}
                  className={clsx(
                    'rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-colors',
                    direction === d
                      ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                      : 'text-ink-secondary hover:bg-black/[0.03] dark:text-ink-secondary-dark',
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          )}

          {operation.param && (
            <label className="flex items-center gap-2 text-sm">
              <span className="text-ink-secondary dark:text-ink-secondary-dark">
                {operation.param.label}
              </span>
              <input
                type={operation.param.type}
                value={param || operation.param.defaultValue}
                onChange={(event) => setParam(event.target.value)}
                placeholder={operation.param.placeholder}
                className="w-28 rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1 outline-none focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03]"
              />
            </label>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-ink-secondary dark:text-ink-secondary-dark">
              Input
            </p>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Type or paste text…"
              rows={8}
              className="mono-output w-full resize-y rounded-xl border border-black/5 bg-black/[0.02] p-3 outline-none focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03]"
            />
          </div>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={swap}
              disabled={operation.selfInverse || !!error || !output}
              title="Swap input and output"
              className="rounded-full border border-black/5 p-2 text-ink-secondary transition-colors hover:bg-black/[0.03] disabled:cursor-not-allowed disabled:opacity-30 dark:border-white/5 dark:text-ink-secondary-dark dark:hover:bg-white/[0.04]"
            >
              <ArrowLeftRight size={16} />
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-ink-secondary dark:text-ink-secondary-dark">
                Output
              </p>
              <CopyButton value={output} />
            </div>
            <textarea
              value={error ? '' : output}
              readOnly
              placeholder={error ?? 'Output appears here…'}
              rows={8}
              className={clsx(
                'mono-output w-full resize-y rounded-xl border p-3 outline-none',
                error
                  ? 'border-red-300 bg-red-50/60 text-red-600 placeholder:text-red-500 dark:border-red-500/30 dark:bg-red-500/10'
                  : 'border-black/5 bg-black/[0.02] dark:border-white/5 dark:bg-white/[0.03]',
              )}
            />
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setInput('');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-3 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
        >
          <BinaryIcon size={13} /> Clear
        </button>
      </section>
    </div>
  );
}
