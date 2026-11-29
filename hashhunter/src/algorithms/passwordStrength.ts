import { COMMON_PASSWORDS } from '../data/commonPasswords';

export interface CharacterClassInfo {
  hasLower: boolean;
  hasUpper: boolean;
  hasDigit: boolean;
  hasSymbol: boolean;
  /** Size of the character set the password actually draws from. */
  poolSize: number;
}

export interface PatternFinding {
  type: 'repeated-char' | 'sequential-chars' | 'sequential-digits' | 'keyboard-pattern' | 'common-password' | 'all-one-class';
  message: string;
}

export type StrengthLabel = 'very weak' | 'weak' | 'fair' | 'strong' | 'very strong';

export interface PasswordStrengthResult {
  length: number;
  classes: CharacterClassInfo;
  /** log2(poolSize) * length — a standard, simplified entropy estimate.
   * This assumes independent, uniformly random characters from the
   * detected pool; it is an upper bound, not a guarantee, and pattern
   * findings below describe exactly where a password falls short of it. */
  bitsEstimate: number;
  searchSpaceDescription: string;
  label: StrengthLabel;
  findings: PatternFinding[];
}

function classifyCharacters(password: string): CharacterClassInfo {
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSymbol) poolSize += 33; // common printable ASCII symbols
  return { hasLower, hasUpper, hasDigit, hasSymbol, poolSize };
}

const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890'];

function findKeyboardPattern(password: string): boolean {
  const lower = password.toLowerCase();
  for (const row of KEYBOARD_ROWS) {
    for (let i = 0; i <= row.length - 4; i += 1) {
      const forward = row.slice(i, i + 4);
      const backward = [...forward].reverse().join('');
      if (lower.includes(forward) || lower.includes(backward)) return true;
    }
  }
  return false;
}

function findSequential(password: string, kind: 'alpha' | 'digit'): boolean {
  const chars = kind === 'alpha' ? password.toLowerCase().replace(/[^a-z]/g, '') : password.replace(/[^0-9]/g, '');
  for (let i = 0; i < chars.length - 2; i += 1) {
    const a = chars.charCodeAt(i);
    const b = chars.charCodeAt(i + 1);
    const c = chars.charCodeAt(i + 2);
    if (b - a === 1 && c - b === 1) return true;
    if (a - b === 1 && b - c === 1) return true;
  }
  return false;
}

function findRepeatedRun(password: string, minRun = 3): boolean {
  let run = 1;
  for (let i = 1; i < password.length; i += 1) {
    run = password[i] === password[i - 1] ? run + 1 : 1;
    if (run >= minRun) return true;
  }
  return false;
}

function strengthLabel(bits: number, findings: PatternFinding[]): StrengthLabel {
  // A password on a known-common/breached list is attacked by trying the
  // list directly, not by searching the full keyspace the entropy
  // estimate assumes — so this must floor the result regardless of bits,
  // the way real guidance (e.g. NIST SP 800-63B) treats known-compromised
  // passwords as unacceptable outright, not merely "lower entropy."
  if (findings.some((f) => f.type === 'common-password')) return 'very weak';

  // Other pattern findings pull the effective strength down a tier, since
  // they mean the real search space an attacker needs is smaller than the
  // naive bits estimate assumes.
  const penalty = Math.min(findings.length, 3);
  const effective = bits - penalty * 10;
  if (effective < 28) return 'very weak';
  if (effective < 36) return 'weak';
  if (effective < 60) return 'fair';
  if (effective < 80) return 'strong';
  return 'very strong';
}

export function analyzePasswordStrength(password: string): PasswordStrengthResult {
  const classes = classifyCharacters(password);
  const bitsEstimate = password.length === 0 ? 0 : password.length * Math.log2(Math.max(classes.poolSize, 1));

  const findings: PatternFinding[] = [];

  if (COMMON_PASSWORDS.has(password.toLowerCase())) {
    findings.push({
      type: 'common-password',
      message: 'This appears on common/breached password lists — treat it as already compromised.',
    });
  }
  if (findRepeatedRun(password)) {
    findings.push({ type: 'repeated-char', message: 'Contains the same character repeated 3+ times in a row.' });
  }
  if (findSequential(password, 'alpha')) {
    findings.push({ type: 'sequential-chars', message: 'Contains a run of sequential letters (e.g. "abc").' });
  }
  if (findSequential(password, 'digit')) {
    findings.push({ type: 'sequential-digits', message: 'Contains a run of sequential digits (e.g. "123").' });
  }
  if (findKeyboardPattern(password)) {
    findings.push({ type: 'keyboard-pattern', message: 'Contains an adjacent-keyboard-key pattern (e.g. "qwer").' });
  }
  const classCount = [classes.hasLower, classes.hasUpper, classes.hasDigit, classes.hasSymbol].filter(Boolean).length;
  if (password.length > 0 && classCount === 1) {
    findings.push({ type: 'all-one-class', message: 'Uses only one character type — mixing types multiplies the search space.' });
  }

  const label = strengthLabel(bitsEstimate, findings);

  const searchSpaceDescription =
    classes.poolSize === 0
      ? 'N/A'
      : `~2^${bitsEstimate.toFixed(0)} ≈ ${(2 ** Math.min(bitsEstimate, 1023)).toExponential(2)} possible combinations`;

  return {
    length: password.length,
    classes,
    bitsEstimate,
    searchSpaceDescription,
    label,
    findings,
  };
}

export interface PolicyRequirement {
  id: string;
  label: string;
  met: boolean;
}

export interface PasswordPolicy {
  minLength: number;
  requireUpper: boolean;
  requireLower: boolean;
  requireDigit: boolean;
  requireSymbol: boolean;
}

export const DEFAULT_POLICY: PasswordPolicy = {
  minLength: 12,
  requireUpper: true,
  requireLower: true,
  requireDigit: true,
  requireSymbol: true,
};

export function checkPolicy(password: string, policy: PasswordPolicy): PolicyRequirement[] {
  const classes = classifyCharacters(password);
  const requirements: PolicyRequirement[] = [
    { id: 'length', label: `At least ${policy.minLength} characters`, met: password.length >= policy.minLength },
  ];
  if (policy.requireUpper) requirements.push({ id: 'upper', label: 'Contains an uppercase letter', met: classes.hasUpper });
  if (policy.requireLower) requirements.push({ id: 'lower', label: 'Contains a lowercase letter', met: classes.hasLower });
  if (policy.requireDigit) requirements.push({ id: 'digit', label: 'Contains a digit', met: classes.hasDigit });
  if (policy.requireSymbol) requirements.push({ id: 'symbol', label: 'Contains a symbol', met: classes.hasSymbol });
  return requirements;
}
