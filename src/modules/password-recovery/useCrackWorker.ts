import { useCallback, useEffect, useRef, useState } from 'react';
import type { CrackJob, CrackMatch, WorkerToMainMessage } from '../../workers/crackTypes';

export type CrackStatus = 'idle' | 'running' | 'paused' | 'done';

export interface CrackState {
  status: CrackStatus;
  attempts: number;
  attemptsPerSecond: number;
  elapsedMs: number;
  matches: CrackMatch[];
  cancelled: boolean;
  error: string | null;
}

const INITIAL_STATE: CrackState = {
  status: 'idle',
  attempts: 0,
  attemptsPerSecond: 0,
  elapsedMs: 0,
  matches: [],
  cancelled: false,
  error: null,
};

export function useCrackWorker() {
  const workerRef = useRef<Worker | null>(null);
  const [state, setState] = useState<CrackState>(INITIAL_STATE);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const start = useCallback((job: CrackJob) => {
    workerRef.current?.terminate();
    const worker = new Worker(new URL('../../workers/crackWorker.ts', import.meta.url), { type: 'module' });
    workerRef.current = worker;

    setState({ ...INITIAL_STATE, status: 'running' });

    worker.onmessage = (event: MessageEvent<WorkerToMainMessage>) => {
      const message = event.data;
      switch (message.type) {
        case 'progress':
          setState((prev) => ({
            ...prev,
            attempts: message.attempts,
            attemptsPerSecond: message.attemptsPerSecond,
            elapsedMs: message.elapsedMs,
          }));
          break;
        case 'match':
          setState((prev) => ({ ...prev, matches: [...prev.matches, message.match] }));
          break;
        case 'done':
          setState((prev) => ({
            ...prev,
            status: 'done',
            attempts: message.attempts,
            elapsedMs: message.elapsedMs,
            cancelled: message.cancelled,
          }));
          break;
        case 'error':
          setState((prev) => ({ ...prev, status: 'done', error: message.message }));
          break;
      }
    };

    worker.postMessage({ type: 'start', job });
  }, []);

  const cancel = useCallback(() => {
    workerRef.current?.postMessage({ type: 'cancel' });
  }, []);

  const pause = useCallback(() => {
    workerRef.current?.postMessage({ type: 'pause' });
    setState((prev) => ({ ...prev, status: 'paused' }));
  }, []);

  const resume = useCallback(() => {
    workerRef.current?.postMessage({ type: 'resume' });
    setState((prev) => ({ ...prev, status: 'running' }));
  }, []);

  const reset = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
    setState(INITIAL_STATE);
  }, []);

  return { state, start, cancel, pause, resume, reset };
}
