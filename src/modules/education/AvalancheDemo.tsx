import { useMemo, useState } from 'react';
import { computeHash } from '../../crypto/hashAlgorithms';
import { useAsyncHash } from './useAsyncHash';

// Exported alongside the component purely so educationHelpers.test.ts can
// verify it directly; not worth a separate file for one pure helper.
// eslint-disable-next-line react-refresh/only-export-components
export function diffPercentage(a: string, b: string): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let differing = 0;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) differing += 1;
  }
  return (differing / a.length) * 100;
}

export function AvalancheDemo() {
  const [text, setText] = useState('I love HashHunter');
  const flipped = useMemo(() => {
    if (text.length === 0) return text;
    const chars = Array.from(text);
    const lastAlphaIndex = [...chars].reverse().findIndex((c) => /[a-zA-Z]/.test(c));
    const index = lastAlphaIndex === -1 ? chars.length - 1 : chars.length - 1 - lastAlphaIndex;
    chars[index] = chars[index] === chars[index].toLowerCase() ? chars[index].toUpperCase() : chars[index].toLowerCase();
    return chars.join('');
  }, [text]);

  const encoder = new TextEncoder();
  const hashA = useAsyncHash(() => computeHash('SHA-256', encoder.encode(text)), [text]);
  const hashB = useAsyncHash(() => computeHash('SHA-256', encoder.encode(flipped)), [flipped]);

  const diff = hashA && hashB ? diffPercentage(hashA, hashB) : null;

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
        A good hash function has the <strong>avalanche effect</strong>: flipping a single
        character's case changes roughly half the output bits. Edit the text below and watch
        both real SHA-256 hashes.
      </p>
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="mono-output w-full rounded-lg border border-black/5 bg-black/[0.02] px-3 py-2 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
      />
      <div className="grid gap-2 text-xs">
        <div className="rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.03]">
          <p className="text-ink-secondary dark:text-ink-secondary-dark">
            SHA-256(<span className="mono-output">{text || '(empty)'}</span>)
          </p>
          <p className="mono-output break-all">{hashA ?? '…'}</p>
        </div>
        <div className="rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.03]">
          <p className="text-ink-secondary dark:text-ink-secondary-dark">
            SHA-256(<span className="mono-output">{flipped || '(empty)'}</span>) — one letter's
            case flipped
          </p>
          <p className="mono-output break-all">{hashB ?? '…'}</p>
        </div>
      </div>
      {diff !== null && (
        <p className="text-xs font-medium">
          {diff.toFixed(1)}% of hex characters differ — a one-character case change produced a
          completely different-looking hash, as expected.
        </p>
      )}
    </div>
  );
}
