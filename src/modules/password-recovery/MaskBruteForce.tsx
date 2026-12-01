import { useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import clsx from 'clsx';
import { HASH_ALGORITHMS, type HashAlgorithmId } from '../../crypto/hashAlgorithms';
import { buildUniformMask, maskSearchSpaceSize } from '../../algorithms/maskGenerator';
import { useCrackWorker } from './useCrackWorker';
import { CrackProgress } from './CrackProgress';
import { formatCount } from '../../utils/format';

type BuilderMode = 'mask' | 'brute-force';
const DEFAULT_MAX_ATTEMPTS = 5_000_000;

export function MaskBruteForce() {
  const [builderMode, setBuilderMode] = useState<BuilderMode>('brute-force');
  const [algorithm, setAlgorithm] = useState<HashAlgorithmId>('MD5');
  const [targetsInput, setTargetsInput] = useState('');

  const [mask, setMask] = useState('?l?l?l?l');
  const [charsetKey, setCharsetKey] = useState<'l' | 'u' | 'd' | 'a'>('l');
  const [length, setLength] = useState(4);
  const [maxAttempts, setMaxAttempts] = useState(DEFAULT_MAX_ATTEMPTS);

  const { state, start, cancel, pause, resume, reset } = useCrackWorker();

  const targets = useMemo(
    () => targetsInput.split(/\r?\n/).map((t) => t.trim()).filter(Boolean),
    [targetsInput],
  );

  const effectiveMask = builderMode === 'mask' ? mask : buildUniformMask(charsetKey, length);

  const { searchSpace, maskError } = useMemo(() => {
    try {
      return { searchSpace: maskSearchSpaceSize(effectiveMask), maskError: null as string | null };
    } catch (err) {
      return { searchSpace: 0n, maskError: err instanceof Error ? err.message : 'Invalid mask.' };
    }
  }, [effectiveMask]);

  const willBeBounded = searchSpace > BigInt(maxAttempts);

  function run() {
    // Never ask the worker to try more candidates than the mask actually
    // has (searchSpace), and never exceed the user's safety cap either —
    // whichever is smaller wins. searchSpace can be a bigger-than-safe-
    // integer BigInt for a large mask, in which case maxAttempts (always a
    // plain, safe number) is necessarily the smaller of the two anyway.
    const effectiveMaxAttempts =
      searchSpace > BigInt(Number.MAX_SAFE_INTEGER) ? maxAttempts : Math.min(maxAttempts, Number(searchSpace));
    reset();
    start({ mode: 'mask', algorithm, targets, mask: effectiveMask, maxAttempts: effectiveMaxAttempts });
  }

  return (
    <div className="space-y-5">
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        Brute-force is just a mask with the same charset at every position — this one generator
        covers both. Candidates are produced lazily and capped by the attempt limit below, so
        this is always bounded; it never tries to enumerate an astronomical space in full.
      </p>

      <div className="flex w-fit rounded-xl border border-black/5 p-1 dark:border-white/5">
        {(['brute-force', 'mask'] as BuilderMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setBuilderMode(m)}
            className={clsx(
              'rounded-lg px-3 py-1.5 text-xs font-medium capitalize',
              builderMode === m
                ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                : 'text-ink-secondary dark:text-ink-secondary-dark',
            )}
          >
            {m === 'mask' ? 'Custom mask' : 'Brute-force (uniform charset)'}
          </button>
        ))}
      </div>

      {builderMode === 'brute-force' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="text-ink-secondary dark:text-ink-secondary-dark">Character set</span>
            <select
              value={charsetKey}
              onChange={(event) => setCharsetKey(event.target.value as typeof charsetKey)}
              className="w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
            >
              <option value="l">lowercase (a-z)</option>
              <option value="u">UPPERCASE (A-Z)</option>
              <option value="d">digits (0-9)</option>
              <option value="a">all (upper+lower+digit+symbol)</option>
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-ink-secondary dark:text-ink-secondary-dark">Length</span>
            <input
              type="number"
              min={1}
              max={12}
              value={length}
              onChange={(event) => setLength(Math.max(1, Number(event.target.value)))}
              className="w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
            />
          </label>
        </div>
      ) : (
        <label className="block space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">
            Mask (?l lower, ?u upper, ?d digit, ?s symbol, ?a all; literal characters allowed)
          </span>
          <input
            value={mask}
            onChange={(event) => setMask(event.target.value)}
            placeholder="?u?l?l?l?d?d?d?d"
            className="mono-output w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
        </label>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">Algorithm</span>
          <select
            value={algorithm}
            onChange={(event) => setAlgorithm(event.target.value as HashAlgorithmId)}
            className="w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
          >
            {HASH_ALGORITHMS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">
            Target hash(es) — one per line ({targets.length})
          </span>
          <textarea
            value={targetsInput}
            onChange={(event) => setTargetsInput(event.target.value)}
            rows={2}
            placeholder="0cc175b9c0f1b6a831c399e269772661"
            className="mono-output w-full resize-y rounded-lg border border-black/5 bg-black/[0.02] p-2 text-xs outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
        </label>
      </div>

      <label className="block space-y-1 text-sm">
        <span className="text-ink-secondary dark:text-ink-secondary-dark">Maximum attempts (safety cap)</span>
        <input
          type="number"
          min={1}
          value={maxAttempts}
          onChange={(event) => setMaxAttempts(Math.max(1, Number(event.target.value)))}
          className="w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
        />
      </label>

      {maskError ? (
        <div className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-500/10 dark:text-red-400">
          <AlertTriangle size={13} className="mt-0.5 shrink-0" />
          {maskError}
        </div>
      ) : (
        <div className="space-y-1 rounded-lg bg-black/[0.02] px-3 py-2 text-xs dark:bg-white/[0.03]">
          <p>
            Full search space: <span className="font-semibold">{searchSpace.toLocaleString()}</span> combinations
          </p>
          {willBeBounded && (
            <p className="flex items-center gap-1.5 text-ink-secondary dark:text-ink-secondary-dark">
              <AlertTriangle size={12} /> This run will stop after {formatCount(maxAttempts)} attempts — far short of
              the full space. Browser-based brute-forcing is nowhere near GPU-based tools like Hashcat; this is for
              small, bounded demonstrations, not real-world brute-forcing of strong passwords.
            </p>
          )}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={run}
          disabled={!!maskError || targets.length === 0 || state.status === 'running'}
          className="rounded-lg bg-brand-blue-deep px-4 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {state.status === 'running' ? 'Running…' : 'Start'}
        </button>
      </div>

      <CrackProgress state={state} onPause={pause} onResume={resume} onCancel={cancel} targetCount={targets.length} />
    </div>
  );
}
