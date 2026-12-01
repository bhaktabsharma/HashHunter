import { useState } from 'react';
import { Play } from 'lucide-react';
import { computeHash } from '../../crypto/hashAlgorithms';

const HEX_CHARS = 2; // truncate SHA-256 to 2 hex chars = 8 bits = 256 possible values

export function CollisionDemo() {
  const [running, setRunning] = useState(false);
  const [attempts, setAttempts] = useState<string[]>([]);
  const [collision, setCollision] = useState<{ a: string; b: string; truncated: string } | null>(null);

  async function run() {
    setRunning(true);
    setCollision(null);
    setAttempts([]);
    const encoder = new TextEncoder();
    const seen = new Map<string, string>();
    const log: string[] = [];

    for (let i = 0; i < 2000; i += 1) {
      const candidate = `candidate-${crypto.randomUUID()}`;
      const full = await computeHash('SHA-256', encoder.encode(candidate));
      const truncated = full.slice(0, HEX_CHARS);
      log.push(`${candidate} → ${truncated}`);

      if (seen.has(truncated)) {
        setCollision({ a: seen.get(truncated)!, b: candidate, truncated });
        break;
      }
      seen.set(truncated, candidate);
    }

    setAttempts(log);
    setRunning(false);
  }

  const possibleValues = 16 ** HEX_CHARS;
  const birthdayEstimate = Math.round(1.25 * Math.sqrt(possibleValues));

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
        Full SHA-256 collisions are computationally infeasible to find — but truncate the
        output to just <strong>{HEX_CHARS} hex characters</strong> ({possibleValues} possible
        values) and the{' '}
        <a
          href="https://en.wikipedia.org/wiki/Birthday_problem"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          birthday paradox
        </a>{' '}
        says a collision should show up after only around <strong>~{birthdayEstimate}</strong>{' '}
        random tries — far fewer than {possibleValues}. This button generates real random
        inputs, hashes each with real SHA-256, and stops the moment two different inputs produce
        the same truncated output.
      </p>
      <button
        type="button"
        onClick={() => void run()}
        disabled={running}
        className="flex items-center gap-1.5 rounded-lg bg-brand-blue-deep px-3 py-2 text-xs font-medium text-white disabled:opacity-60"
      >
        <Play size={13} /> {running ? 'Searching…' : 'Find a collision'}
      </button>

      {collision && (
        <div className="rounded-lg bg-emerald-50 p-3 text-xs dark:bg-emerald-500/10">
          <p className="font-medium">
            Collision found after {attempts.length} attempt(s) — both inputs truncate to{' '}
            <span className="mono-output">{collision.truncated}</span>:
          </p>
          <p className="mono-output mt-1 break-all">{collision.a}</p>
          <p className="mono-output break-all">{collision.b}</p>
        </div>
      )}
      {!running && attempts.length > 0 && !collision && (
        <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
          No collision in {attempts.length} attempts — rare for this truncation length, but
          possible; try again.
        </p>
      )}
    </div>
  );
}
