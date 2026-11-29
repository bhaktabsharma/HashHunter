import { useMemo, useState } from 'react';
import { parseHashFormat } from '../../algorithms/hashFormatParser';
import { EmptyState } from '../../components/common/EmptyState';
import { FileSearch } from 'lucide-react';

export function HashFormatParserPanel() {
  const [input, setInput] = useState('');
  const result = useMemo(() => (input.trim() ? parseHashFormat(input) : null), [input]);

  return (
    <div className="space-y-5">
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        Extracts the named fields (algorithm, cost/rounds, salt, hash) from structured password
        hash formats — bcrypt, sha256crypt/sha512crypt, Argon2, md5crypt, and crypt-style PBKDF2.
        A bare hex digest has no such fields to extract; use the Hash Identifier for that.
      </p>
      <input
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Paste a structured hash, e.g. $2b$12$…"
        className="mono-output w-full rounded-xl border border-black/5 bg-black/[0.02] p-3 text-sm outline-none focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03]"
      />
      {!input.trim() ? (
        <EmptyState
          icon={FileSearch}
          title="Paste a structured hash above"
          description="Supported: bcrypt, sha256crypt ($5$), sha512crypt ($6$), md5crypt ($1$), Argon2, crypt-style PBKDF2."
        />
      ) : result ? (
        <div className="rounded-xl border border-black/5 p-4 dark:border-white/5">
          <h3 className="mb-2 text-sm font-semibold">{result.format}</h3>
          <div className="space-y-1.5">
            {result.fields.map((field) => (
              <div key={field.name} className="flex flex-col gap-0.5 text-xs sm:flex-row sm:items-baseline sm:gap-3">
                <span className="w-56 shrink-0 text-ink-secondary dark:text-ink-secondary-dark">{field.name}</span>
                <span className="mono-output break-all">{field.value}</span>
                {field.note && <span className="text-ink-secondary dark:text-ink-secondary-dark">({field.note})</span>}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Doesn't match a supported structured format.
        </p>
      )}
    </div>
  );
}
