import type { HashAlgorithmId } from '../crypto/hashAlgorithms';
import type { RuleId } from '../algorithms/passwordRules';

export interface DictionaryJob {
  mode: 'dictionary';
  algorithm: HashAlgorithmId;
  /** Lowercase hex digests to search for. */
  targets: string[];
  words: string[];
  rules: RuleId[];
}

export interface MaskJob {
  mode: 'mask';
  algorithm: HashAlgorithmId;
  targets: string[];
  mask: string;
  maxAttempts: number;
}

export type CrackJob = DictionaryJob | MaskJob;

export interface CrackMatch {
  hash: string;
  plaintext: string;
}

export type MainToWorkerMessage =
  | { type: 'start'; job: CrackJob }
  | { type: 'cancel' }
  | { type: 'pause' }
  | { type: 'resume' };

export type WorkerToMainMessage =
  | { type: 'progress'; attempts: number; elapsedMs: number; attemptsPerSecond: number }
  | { type: 'match'; match: CrackMatch }
  | { type: 'done'; attempts: number; elapsedMs: number; cancelled: boolean }
  | { type: 'error'; message: string };
