/// <reference lib="webworker" />
import { computeHash } from '../crypto/hashAlgorithms';
import { applyRules } from '../algorithms/passwordRules';
import { generateMaskCandidates } from '../algorithms/maskGenerator';
import type { CrackJob, MainToWorkerMessage, WorkerToMainMessage } from './crackTypes';

const ctx = self as unknown as DedicatedWorkerGlobalScope;

let cancelled = false;
let paused = false;

function post(message: WorkerToMainMessage) {
  ctx.postMessage(message);
}

/** Yields control back to the event loop so queued 'cancel'/'pause'
 * messages actually get processed between chunks — without this, a tight
 * synchronous-looking loop (even one with awaits on microtasks) can starve
 * the message queue, which is a macrotask. */
function yieldToEventLoop(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function waitWhilePaused(): Promise<void> {
  while (paused && !cancelled) {
    await yieldToEventLoop();
  }
}

const CHUNK_SIZE = 200;
const PROGRESS_INTERVAL_MS = 200;

async function runJob(job: CrackJob) {
  const targets = new Set(job.targets.map((t) => t.toLowerCase()));
  const encoder = new TextEncoder();
  let attempts = 0;
  const start = performance.now();
  let lastProgressPost = start;

  async function tryCandidate(candidate: string): Promise<void> {
    const digest = await computeHash(job.algorithm, encoder.encode(candidate));
    attempts += 1;
    if (targets.has(digest)) {
      post({ type: 'match', match: { hash: digest, plaintext: candidate } });
      targets.delete(digest);
    }
  }

  async function maybeReportProgress() {
    const now = performance.now();
    if (now - lastProgressPost >= PROGRESS_INTERVAL_MS) {
      const elapsedMs = now - start;
      post({
        type: 'progress',
        attempts,
        elapsedMs,
        attemptsPerSecond: elapsedMs > 0 ? Math.round((attempts / elapsedMs) * 1000) : 0,
      });
      lastProgressPost = now;
    }
  }

  if (job.mode === 'dictionary') {
    outer: for (const word of job.words) {
      const variants = applyRules(word, job.rules);
      for (const variant of variants) {
        await waitWhilePaused();
        if (cancelled || targets.size === 0) break outer;
        await tryCandidate(variant);
        if (attempts % CHUNK_SIZE === 0) {
          await yieldToEventLoop();
          await maybeReportProgress();
        }
      }
    }
  } else {
    for (const candidate of generateMaskCandidates(job.mask, job.maxAttempts)) {
      await waitWhilePaused();
      if (cancelled || targets.size === 0) break;
      await tryCandidate(candidate);
      if (attempts % CHUNK_SIZE === 0) {
        await yieldToEventLoop();
        await maybeReportProgress();
      }
    }
  }

  const elapsedMs = performance.now() - start;
  post({ type: 'done', attempts, elapsedMs, cancelled });
}

ctx.onmessage = (event: MessageEvent<MainToWorkerMessage>) => {
  const message = event.data;
  switch (message.type) {
    case 'start':
      cancelled = false;
      paused = false;
      runJob(message.job).catch((err) => {
        post({ type: 'error', message: err instanceof Error ? err.message : 'Unknown worker error.' });
      });
      break;
    case 'cancel':
      cancelled = true;
      break;
    case 'pause':
      paused = true;
      break;
    case 'resume':
      paused = false;
      break;
  }
};
