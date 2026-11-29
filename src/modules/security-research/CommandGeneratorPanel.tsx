import { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import clsx from 'clsx';
import { CRACKING_REFERENCE } from '../../data/crackingReference';
import { buildHashcatCommand, buildJohnCommand, type AttackMode } from '../../algorithms/commandGenerator';
import { CopyButton } from '../../components/common/CopyButton';

const ATTACK_MODES: { id: AttackMode; label: string }[] = [
  { id: 'dictionary', label: 'Dictionary' },
  { id: 'dictionary-rules', label: 'Dictionary + rules' },
  { id: 'mask', label: 'Mask (brute-force)' },
  { id: 'combinator', label: 'Combinator' },
];

export function CommandGeneratorPanel() {
  const [entryId, setEntryId] = useState(CRACKING_REFERENCE[0].id);
  const [attackMode, setAttackMode] = useState<AttackMode>('dictionary');
  const [hashFile, setHashFile] = useState('hashes.txt');
  const [wordlistFile, setWordlistFile] = useState('wordlist.txt');
  const [rulesFile, setRulesFile] = useState('rules/best64.rule');
  const [mask, setMask] = useState('?a?a?a?a?a?a?a?a');

  const entry = useMemo(() => CRACKING_REFERENCE.find((e) => e.id === entryId) ?? CRACKING_REFERENCE[0], [entryId]);

  const hashcatCmd = buildHashcatCommand({ entry, hashFile, wordlistFile, rulesFile, mask, attackMode });
  const johnCmd = buildJohnCommand({ entry, hashFile, wordlistFile, rulesFile, mask, attackMode });

  return (
    <div className="space-y-5">
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        Generates command <em>templates</em> for running Hashcat or John the Ripper locally —
        for authorized testing and your own password recovery only. HashHunter never executes
        these; nothing here touches real files. Fill in the placeholder paths for your setup.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">Hash type</span>
          <select
            value={entryId}
            onChange={(event) => setEntryId(event.target.value)}
            className="w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
          >
            {CRACKING_REFERENCE.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">Attack mode</span>
          <select
            value={attackMode}
            onChange={(event) => setAttackMode(event.target.value as AttackMode)}
            className="w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
          >
            {ATTACK_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-ink-secondary dark:text-ink-secondary-dark">Hash file</span>
          <input
            value={hashFile}
            onChange={(event) => setHashFile(event.target.value)}
            className="mono-output w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
        </label>
        {attackMode === 'mask' ? (
          <label className="space-y-1 text-sm">
            <span className="text-ink-secondary dark:text-ink-secondary-dark">Mask</span>
            <input
              value={mask}
              onChange={(event) => setMask(event.target.value)}
              className="mono-output w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
            />
          </label>
        ) : (
          <label className="space-y-1 text-sm">
            <span className="text-ink-secondary dark:text-ink-secondary-dark">Wordlist file</span>
            <input
              value={wordlistFile}
              onChange={(event) => setWordlistFile(event.target.value)}
              className="mono-output w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
            />
          </label>
        )}
        {attackMode === 'dictionary-rules' && (
          <label className="space-y-1 text-sm sm:col-span-2">
            <span className="text-ink-secondary dark:text-ink-secondary-dark">Rules file (hashcat)</span>
            <input
              value={rulesFile}
              onChange={(event) => setRulesFile(event.target.value)}
              className="mono-output w-full rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 outline-none dark:border-white/5 dark:bg-white/[0.03]"
            />
          </label>
        )}
      </div>

      {entry.notes && (
        <div className="flex items-start gap-2 rounded-lg bg-brand-yellow-soft px-3 py-2 text-xs dark:bg-brand-yellow/10">
          <Info size={13} className="mt-0.5 shrink-0" />
          {entry.notes}
        </div>
      )}

      <div className="space-y-3">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs font-semibold">Hashcat (mode {entry.hashcatMode})</span>
            <CopyButton value={hashcatCmd} />
          </div>
          <pre className="mono-output overflow-x-auto rounded-lg bg-black/[0.03] p-2.5 text-xs dark:bg-white/[0.04]">{hashcatCmd}</pre>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className={clsx('text-xs font-semibold', !entry.johnFormat && 'text-ink-secondary dark:text-ink-secondary-dark')}>
              John the Ripper {!entry.johnFormat && '(no fixed --format — check john --list=formats)'}
            </span>
            <CopyButton value={johnCmd} />
          </div>
          <pre className="mono-output overflow-x-auto rounded-lg bg-black/[0.03] p-2.5 text-xs dark:bg-white/[0.04]">{johnCmd}</pre>
        </div>
        <div className="rounded-lg border border-black/5 p-2.5 text-xs text-ink-secondary dark:border-white/5 dark:text-ink-secondary-dark">
          Example hash for this type: <span className="mono-output break-all">{entry.exampleHash}</span>
        </div>
      </div>
    </div>
  );
}
