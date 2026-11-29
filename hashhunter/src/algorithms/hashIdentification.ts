/**
 * Structural hash identification.
 *
 * This is pattern matching on length, character set and known prefixes —
 * it can never be a definitive identification, because many algorithms
 * share an output length (e.g. a 32-char hex string is ambiguously MD5,
 * NTLM, or an MD4/MD2 variant). Every result below is reported as a
 * *candidate* with a confidence level, never as a certainty, and the UI
 * must not present this as a verified identification.
 */

export type Confidence = 'high' | 'medium' | 'low';

export interface HashCandidate {
  name: string;
  confidence: Confidence;
  explanation: string;
}

export interface IdentificationResult {
  input: string;
  normalized: string;
  length: number;
  isHex: boolean;
  candidates: HashCandidate[];
}

const HEX_RE = /^[a-f0-9]+$/i;

/** Modular-crypt-format and other prefixed schemes, checked before raw length matching. */
const PREFIX_RULES: { re: RegExp; name: string; explanation: string }[] = [
  {
    re: /^\$2[aby]?\$\d{2}\$[./A-Za-z0-9]{53}$/,
    name: 'bcrypt',
    explanation: 'Modular crypt format "$2a/2b/2y$cost$salt+hash", 60 characters total.',
  },
  {
    re: /^\$argon2(id|i|d)\$v=\d+\$m=\d+,t=\d+,p=\d+\$[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+$/,
    name: 'Argon2',
    explanation: 'Argon2 encoded hash carrying its own memory/time/parallelism parameters.',
  },
  {
    re: /^\$6\$(?:rounds=\d+\$)?[./A-Za-z0-9]{1,16}\$[./A-Za-z0-9]{86}$/,
    name: 'SHA-512 crypt ($6$)',
    explanation: 'glibc crypt(3) SHA-512 scheme, used in /etc/shadow.',
  },
  {
    re: /^\$5\$(?:rounds=\d+\$)?[./A-Za-z0-9]{1,16}\$[./A-Za-z0-9]{43}$/,
    name: 'SHA-256 crypt ($5$)',
    explanation: 'glibc crypt(3) SHA-256 scheme, used in /etc/shadow.',
  },
  {
    re: /^\$1\$[./A-Za-z0-9]{1,8}\$[./A-Za-z0-9]{22}$/,
    name: 'MD5 crypt ($1$)',
    explanation: 'Legacy glibc crypt(3) MD5 scheme — considered weak.',
  },
  {
    re: /^\$pbkdf2(-sha\d+)?\$\d+\$[./A-Za-z0-9+]+\$[./A-Za-z0-9+]+$/,
    name: 'PBKDF2 (crypt-style)',
    explanation: 'PBKDF2 encoded with an explicit iteration count and salt.',
  },
  {
    re: /^\$S\$[./A-Za-z0-9]{52}$/,
    name: 'Drupal / phpass',
    explanation: 'phpass portable hash format used by Drupal and WordPress.',
  },
  {
    re: /^\{SSHA\}[A-Za-z0-9+/=]+$/,
    name: 'Salted SHA-1 (SSHA, LDAP)',
    explanation: 'LDAP userPassword salted SHA-1 scheme.',
  },
  {
    re: /^[0-9a-f]{32}:[A-Za-z0-9./+]+$/i,
    name: 'MySQL < 4.1 / salted MD5',
    explanation: 'A 32-char hex digest paired with a visible salt component.',
  },
  {
    re: /^\*[0-9A-F]{40}$/,
    name: 'MySQL 4.1+ (PASSWORD())',
    explanation: 'MySQL\'s modern password hash: "*" followed by a 40-char SHA-1 digest.',
  },
];

/** Pure length/charset candidates, used when no structural prefix matches. */
function lengthCandidates(hex: string, isHex: boolean): HashCandidate[] {
  const length = hex.length;
  const candidates: HashCandidate[] = [];

  if (!isHex) return candidates;

  const push = (name: string, confidence: Confidence, explanation: string) =>
    candidates.push({ name, confidence, explanation });

  switch (length) {
    case 16:
      push('NTLM / MD4', 'low', 'A 16-byte digest — NTLM, MD4 and MD5[:16] all share this width.');
      push('LM hash (half)', 'low', 'One 8-byte LM hash half is 16 hex characters.');
      break;
    case 32:
      push('MD5', 'medium', 'Most common algorithm producing a 128-bit / 32-char hex digest.');
      push('NTLM', 'medium', 'Windows NTLM hashes are also 128-bit MD4 digests, 32 hex chars.');
      push('MD4', 'low', 'Less common today, but the same 128-bit width as MD5/NTLM.');
      break;
    case 40:
      push('SHA-1', 'high', 'The dominant 160-bit / 40-char hex algorithm.');
      push('MySQL 4.1+ (PASSWORD(), unprefixed)', 'low', 'Same width as SHA-1 if the leading "*" was stripped.');
      break;
    case 56:
      push('SHA-224', 'medium', '224-bit digest, 56 hex characters.');
      push('SHA3-224', 'low', 'SHA-3 variant at the same output width as SHA-224.');
      break;
    case 64:
      push('SHA-256', 'high', 'The dominant 256-bit / 64-char hex algorithm today.');
      push('SHA3-256', 'medium', 'Same output width as SHA-256; structurally indistinguishable from hex alone.');
      push('BLAKE2s', 'low', 'Default BLAKE2s output is also 256 bits.');
      push('SHA-512/256', 'low', 'A SHA-512 variant truncated to 256 bits.');
      push('RIPEMD-256', 'low', 'Uncommon, but matches this width.');
      break;
    case 96:
      push('SHA-384', 'high', '384-bit digest, 96 hex characters — rarely shared with other common algorithms.');
      break;
    case 128:
      push('SHA-512', 'high', 'The dominant 512-bit / 128-char hex algorithm.');
      push('SHA3-512', 'medium', 'Same output width as SHA-512.');
      push('BLAKE2b', 'low', 'Default BLAKE2b output is also 512 bits.');
      push('Whirlpool', 'low', 'Also a 512-bit digest.');
      break;
    default:
      break;
  }

  return candidates;
}

export function identifyHash(rawInput: string): IdentificationResult {
  const input = rawInput.trim();
  const normalized = input.toLowerCase();
  const isHex = HEX_RE.test(input);
  const candidates: HashCandidate[] = [];

  for (const rule of PREFIX_RULES) {
    if (rule.re.test(input)) {
      candidates.push({ name: rule.name, confidence: 'high', explanation: rule.explanation });
    }
  }

  if (candidates.length === 0) {
    candidates.push(...lengthCandidates(normalized, isHex));
  }

  if (candidates.length === 0) {
    candidates.push({
      name: 'Unrecognized format',
      confidence: 'low',
      explanation: isHex
        ? `No known algorithm commonly produces a ${input.length}-character hex digest.`
        : 'Input is not a recognized structural format and is not pure hexadecimal.',
    });
  }

  return { input, normalized, length: input.length, isHex, candidates };
}

export function identifyHashBatch(rawInputs: string): IdentificationResult[] {
  return rawInputs
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(identifyHash);
}
