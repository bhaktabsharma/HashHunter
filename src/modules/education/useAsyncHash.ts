import { useEffect, useState, type DependencyList } from 'react';

/** Runs an async hash computation and returns its latest resolved value,
 * re-running whenever deps change. Returns null while the first result for
 * the current deps hasn't resolved yet, and guards against a stale result
 * from a superseded call overwriting a newer one. */
export function useAsyncHash(compute: () => Promise<string>, deps: DependencyList): string | null {
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    compute().then((value) => {
      if (!cancelled) setResult(value);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return result;
}
