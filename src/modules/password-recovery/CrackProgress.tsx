import { AlertTriangle, CheckCircle2, Pause, Play, Square } from 'lucide-react';
import { CopyButton } from '../../components/common/CopyButton';
import { formatCount } from '../../utils/format';
import type { CrackState } from './useCrackWorker';

interface CrackProgressProps {
  state: CrackState;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
  targetCount: number;
}

export function CrackProgress({ state, onPause, onResume, onCancel, targetCount }: CrackProgressProps) {
  if (state.status === 'idle') return null;

  return (
    <div className="space-y-3 rounded-xl border border-black/5 p-4 dark:border-white/5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-xs text-ink-secondary dark:text-ink-secondary-dark">
          <span>{formatCount(state.attempts)} attempts</span>
          <span>{formatCount(state.attemptsPerSecond)}/s</span>
          <span>{(state.elapsedMs / 1000).toFixed(1)}s</span>
          <span>
            {state.matches.length} / {targetCount} found
          </span>
        </div>
        <div className="flex gap-2">
          {state.status === 'running' && (
            <button
              type="button"
              onClick={onPause}
              className="flex items-center gap-1.5 rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium dark:border-white/5"
            >
              <Pause size={12} /> Pause
            </button>
          )}
          {state.status === 'paused' && (
            <button
              type="button"
              onClick={onResume}
              className="flex items-center gap-1.5 rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium dark:border-white/5"
            >
              <Play size={12} /> Resume
            </button>
          )}
          {(state.status === 'running' || state.status === 'paused') && (
            <button
              type="button"
              onClick={onCancel}
              className="flex items-center gap-1.5 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 dark:border-red-500/30 dark:text-red-400"
            >
              <Square size={12} /> Cancel
            </button>
          )}
        </div>
      </div>

      {state.error && (
        <div className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400">
          <AlertTriangle size={13} className="mt-0.5 shrink-0" />
          {state.error}
        </div>
      )}

      {state.status === 'done' && (
        <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
          {state.cancelled ? 'Cancelled.' : 'Finished.'} {formatCount(state.attempts)} attempts in{' '}
          {(state.elapsedMs / 1000).toFixed(1)}s.{' '}
          {state.matches.length === 0 && !state.cancelled && 'No matches found in this run.'}
        </p>
      )}

      {state.matches.length > 0 && (
        <div className="space-y-1">
          {state.matches.map((match, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs dark:bg-emerald-500/10"
            >
              <div className="flex min-w-0 items-center gap-2">
                <CheckCircle2 size={13} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="mono-output truncate">{match.hash}</span>
                <span>→</span>
                <span className="mono-output font-semibold">{match.plaintext}</span>
              </div>
              <CopyButton value={match.plaintext} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
