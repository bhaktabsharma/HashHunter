import { useMemo, useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import clsx from 'clsx';
import { HASH_ALGORITHMS, type HashAlgorithmId } from '../../crypto/hashAlgorithms';
import { RULES, estimateRuleExpansion, type RuleId } from '../../algorithms/passwordRules';
import { useCrackWorker } from './useCrackWorker';
import { CrackProgress } from './CrackProgress';
import { formatCount } from '../../utils/format';

export function DictionaryAttack() {
  const [algorithm, setAlgorithm] = useState<HashAlgorithmId>('MD5');
  const [targetsInput, setTargetsInput] = useState('');
  const [wordsInput, setWordsInput] = useState('');
  const [enabledRules, setEnabledRules] = useState<Set<RuleId>>(new Set(['as-is']));
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { state, start, cancel, pause, resume, reset } = useCrackWorker();

  const targets = useMemo(
    () => targetsInput.split(/\r?\n/).map((t) => t.trim()).filter(Boolean),
    [targetsInput],
  );
  const words = useMemo(
    () => wordsInput.split(/\r?\n/).map((w) => w.trim()).filter(Boolean),
    [wordsInput],
  );
  const estimatedCandidates = useMemo(
    () => estimateRuleExpansion(words.length, Array.from(enabledRules)),
    [words.length, enabledRules],
  );

  function toggleRule(id: RuleId) {
    setEnabledRules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function run() {
    reset();
    start({ mode: 'dictionary', algorithm, targets, words, rules: Array.from(enabledRules) });
  }

  return (
    <div className="space-y-5">
      <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
        Tests candidate words (and their rule-based variants) against one or more target hashes.
        Runs entirely in a Web Worker, so the interface stays responsive and you can pause,
        resume, or cancel at any time. This is for authorized testing and your own password
        recovery — never for accessing accounts you don't own or aren't authorized to test.
      </p>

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
            placeholder="5d41402abc4b2a76b9719d911017c592"
            className="mono-output w-full resize-y rounded-lg border border-black/5 bg-black/[0.02] p-2 text-xs outline-none dark:border-white/5 dark:bg-white/[0.03]"
          />
        </label>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
            Wordlist — one per line ({formatCount(words.length)})
          </span>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
          >
            <UploadCloud size={13} /> Import wordlist
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,text/plain"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) file.text().then((text) => setWordsInput((prev) => (prev ? `${prev}\n${text}` : text)));
              event.target.value = '';
            }}
          />
        </div>
        <textarea
          value={wordsInput}
          onChange={(event) => setWordsInput(event.target.value)}
          rows={5}
          placeholder={'password\nqwerty\nletmein\n…'}
          className="mono-output w-full resize-y rounded-lg border border-black/5 bg-black/[0.02] p-2 text-xs outline-none dark:border-white/5 dark:bg-white/[0.03]"
        />
      </div>

      <div>
        <p className="mb-1.5 text-sm text-ink-secondary dark:text-ink-secondary-dark">Rule-based transformations</p>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {RULES.map((rule) => (
            <label
              key={rule.id}
              className={clsx(
                'flex cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-1.5 text-xs',
                enabledRules.has(rule.id)
                  ? 'border-brand-blue/40 bg-brand-blue-soft dark:bg-brand-blue/10'
                  : 'border-black/5 dark:border-white/5',
              )}
            >
              <input
                type="checkbox"
                checked={enabledRules.has(rule.id)}
                onChange={() => toggleRule(rule.id)}
                className="mt-0.5 accent-brand-blue"
              />
              <span>
                <span className="font-medium">{rule.label}</span>
                <span className="block text-ink-secondary dark:text-ink-secondary-dark">{rule.description}</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg bg-black/[0.02] px-3 py-2 text-xs dark:bg-white/[0.03]">
        <span>
          Estimated candidates: <span className="font-semibold">{formatCount(estimatedCandidates)}</span> (actual may
          be lower after de-duplication)
        </span>
        <button
          type="button"
          onClick={run}
          disabled={targets.length === 0 || words.length === 0 || state.status === 'running'}
          className="rounded-lg bg-brand-blue-deep px-4 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {state.status === 'running' ? 'Running…' : 'Start'}
        </button>
      </div>

      <CrackProgress state={state} onPause={pause} onResume={resume} onCancel={cancel} targetCount={targets.length} />
    </div>
  );
}
