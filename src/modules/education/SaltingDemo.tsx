import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { computeHash } from '../../crypto/hashAlgorithms';
import { generateRandomBytes } from '../../crypto/generators';

interface Row {
  salt: string;
  hash: string;
}

export function SaltingDemo() {
  const [password, setPassword] = useState('hunter2');
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);

  async function generate() {
    setBusy(true);
    const encoder = new TextEncoder();
    const newRows: Row[] = [];
    for (let i = 0; i < 3; i += 1) {
      const salt = generateRandomBytes(8, 'hex');
      const hash = await computeHash('SHA-256', encoder.encode(salt + password));
      newRows.push({ salt, hash });
    }
    setRows(newRows);
    setBusy(false);
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
        The exact same password produces a completely different stored hash every time, because
        a fresh random <strong>salt</strong> is prepended before hashing. This is why two users
        with the identical password don't show matching rows in a breached database, and why
        precomputed rainbow tables don't work against salted hashes.
      </p>
      <div className="flex items-center gap-2">
        <input
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mono-output flex-1 rounded-lg border border-black/5 bg-black/[0.02] px-3 py-2 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
        />
        <button
          type="button"
          onClick={() => void generate()}
          disabled={!password || busy}
          className="flex items-center gap-1.5 rounded-lg bg-brand-blue-deep px-3 py-2 text-xs font-medium text-white disabled:opacity-40"
        >
          <RefreshCw size={13} /> Generate 3 salted hashes
        </button>
      </div>
      {rows.length > 0 && (
        <div className="space-y-1.5">
          {rows.map((row, i) => (
            <div key={i} className="rounded-lg bg-black/[0.02] p-2 text-xs dark:bg-white/[0.03]">
              <p className="text-ink-secondary dark:text-ink-secondary-dark">
                salt = <span className="mono-output">{row.salt}</span>
              </p>
              <p className="mono-output break-all">SHA-256(salt + password) = {row.hash}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
