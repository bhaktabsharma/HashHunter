import { WORDLIST } from '../data/wordlist';
import { bytesToHex } from '@noble/hashes/utils';

const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.<>/?';
/** Characters that are easy to misread (0/O, 1/l/I, etc.). */
const AMBIGUOUS = '0O1lI|';

export interface PasswordGeneratorOptions {
  length: number;
  useUpper: boolean;
  useLower: boolean;
  useDigits: boolean;
  useSymbols: boolean;
  excludeAmbiguous: boolean;
}

/** Returns a cryptographically random integer in [0, max). Uses rejection
 * sampling against crypto.getRandomValues so the result is unbiased — a
 * naive `Math.random() * max` is neither secure nor (for non-power-of-two
 * max) uniform. Scales to any max (not just max <= 256, needed for the
 * 1997-entry wordlist) by using enough random bytes to cover it and
 * rejecting the biased remainder of that byte range. */
function secureRandomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0) throw new Error('max must be a positive integer.');
  if (max === 1) return 0;

  const bytesNeeded = Math.max(1, Math.ceil(Math.ceil(Math.log2(max)) / 8));
  const totalRange = 256 ** bytesNeeded;
  const validRange = Math.floor(totalRange / max) * max;

  const bytes = new Uint8Array(bytesNeeded);
  let value: number;
  do {
    crypto.getRandomValues(bytes);
    value = 0;
    for (const byte of bytes) value = value * 256 + byte;
  } while (value >= validRange);
  return value % max;
}

function buildCharPool(options: PasswordGeneratorOptions): string {
  let pool = '';
  if (options.useLower) pool += LOWER;
  if (options.useUpper) pool += UPPER;
  if (options.useDigits) pool += DIGITS;
  if (options.useSymbols) pool += SYMBOLS;
  if (options.excludeAmbiguous) {
    pool = Array.from(pool)
      .filter((c) => !AMBIGUOUS.includes(c))
      .join('');
  }
  return pool;
}

export function generatePassword(options: PasswordGeneratorOptions): string {
  const pool = buildCharPool(options);
  if (pool.length === 0) throw new Error('Select at least one character type.');
  if (options.length < 1) throw new Error('Length must be at least 1.');

  // Guarantee at least one character from each selected class, then fill
  // the rest randomly, then shuffle — otherwise a naive random pick over
  // the combined pool could (rarely but possibly) omit a required class
  // entirely, which would silently violate what the user asked for.
  const requiredPools = [
    options.useLower ? LOWER : '',
    options.useUpper ? UPPER : '',
    options.useDigits ? DIGITS : '',
    options.useSymbols ? SYMBOLS : '',
  ]
    .filter(Boolean)
    .map((p) => (options.excludeAmbiguous ? Array.from(p).filter((c) => !AMBIGUOUS.includes(c)).join('') : p));

  if (options.length < requiredPools.length) {
    throw new Error(`Length must be at least ${requiredPools.length} to include every selected character type.`);
  }

  const chars: string[] = requiredPools.map((p) => p[secureRandomInt(p.length)]);
  while (chars.length < options.length) {
    chars.push(pool[secureRandomInt(pool.length)]);
  }
  // Fisher-Yates shuffle so the guaranteed characters aren't always at the front.
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = secureRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export interface PassphraseOptions {
  wordCount: number;
  separator: string;
  capitalize: boolean;
  includeNumber: boolean;
}

export function generatePassphrase(options: PassphraseOptions): { phrase: string; bitsEstimate: number } {
  if (options.wordCount < 1) throw new Error('Word count must be at least 1.');
  const words: string[] = [];
  for (let i = 0; i < options.wordCount; i += 1) {
    const word = WORDLIST[secureRandomInt(WORDLIST.length)];
    words.push(options.capitalize ? word[0].toUpperCase() + word.slice(1) : word);
  }
  if (options.includeNumber) {
    words.push(String(secureRandomInt(100)));
  }
  const bitsPerWord = Math.log2(WORDLIST.length);
  const bitsEstimate = bitsPerWord * options.wordCount + (options.includeNumber ? Math.log2(100) : 0);
  return { phrase: words.join(options.separator), bitsEstimate };
}

export type RandomEncoding = 'hex' | 'base64' | 'base64url';

function encodeRandomBytes(bytes: Uint8Array, encoding: RandomEncoding): string {
  if (encoding === 'hex') return bytesToHex(bytes);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  const b64 = btoa(binary);
  if (encoding === 'base64') return b64;
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function generateRandomBytes(byteLength: number, encoding: RandomEncoding): string {
  if (byteLength < 1) throw new Error('Byte length must be at least 1.');
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return encodeRandomBytes(bytes, encoding);
}
