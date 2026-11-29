interface Row {
  method: string;
  verdict: 'Never use' | 'Legacy only' | 'Acceptable' | 'Recommended';
  notes: string;
}

const ROWS: Row[] = [
  { method: 'Plain text', verdict: 'Never use', notes: 'Any database breach immediately exposes every credential.' },
  {
    method: 'Unsalted MD5 / SHA-1 / SHA-256',
    verdict: 'Never use',
    notes: 'Fast, unsalted hashes are crackable at billions of guesses/second on commodity GPUs, and precomputed rainbow tables defeat them instantly.',
  },
  {
    method: 'Salted fast hash (e.g. SHA-256 + salt, single pass)',
    verdict: 'Legacy only',
    notes: 'Salting defeats rainbow tables but a single fast hash pass is still brute-forceable quickly per-password on modern GPUs.',
  },
  {
    method: 'PBKDF2 (high iteration count)',
    verdict: 'Acceptable',
    notes: 'Deliberately slow and tunable; widely supported (including natively via Web Crypto). Less GPU/ASIC-resistant than memory-hard alternatives.',
  },
  {
    method: 'bcrypt',
    verdict: 'Acceptable',
    notes: 'Mature, battle-tested, tunable cost factor. Limited to 72 bytes of input and a fixed, relatively small memory footprint.',
  },
  {
    method: 'scrypt',
    verdict: 'Acceptable',
    notes: 'Memory-hard, raising the cost of parallel hardware attacks versus PBKDF2/bcrypt.',
  },
  {
    method: 'Argon2id',
    verdict: 'Recommended',
    notes: 'Winner of the 2015 Password Hashing Competition; tunable memory, time and parallelism. Current OWASP-recommended default where available.',
  },
];

const VERDICT_STYLES: Record<Row['verdict'], string> = {
  'Never use': 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  'Legacy only': 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400',
  Acceptable: 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue',
  Recommended: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
};

export function StorageComparison() {
  return (
    <div className="glass-panel space-y-3 p-5">
      <div>
        <h3 className="text-sm font-semibold">Password storage method comparison</h3>
        <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
          Reference only — HashHunter doesn't store anything. This reflects general,
          widely-published security guidance (e.g. OWASP's Password Storage Cheat Sheet), not a
          live benchmark.
        </p>
      </div>
      <div className="space-y-2">
        {ROWS.map((row) => (
          <div key={row.method} className="rounded-xl border border-black/5 p-3 dark:border-white/5">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">{row.method}</span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${VERDICT_STYLES[row.verdict]}`}>
                {row.verdict}
              </span>
            </div>
            <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">{row.notes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
