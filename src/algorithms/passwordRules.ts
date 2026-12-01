/**
 * Rule-based word transformations for dictionary attacks — the same idea
 * as Hashcat/John "rules," reimplemented as a small, explicit, auditable
 * set rather than a general rule-engine DSL. Each rule is independently
 * toggleable; applying several multiplies candidates per word, so the UI
 * shows the resulting multiplier rather than letting it balloon silently.
 */

export type RuleId =
  | 'as-is'
  | 'lowercase'
  | 'uppercase'
  | 'capitalize'
  | 'append-digits-0-9'
  | 'append-common-years'
  | 'append-common-symbols'
  | 'leet-speak';

export interface RuleInfo {
  id: RuleId;
  label: string;
  description: string;
  /** How many variants this rule contributes per input word (for the
   * estimate shown in the UI before running). */
  multiplier: number;
}

export const RULES: RuleInfo[] = [
  { id: 'as-is', label: 'As-is', description: 'The word unchanged.', multiplier: 1 },
  { id: 'lowercase', label: 'lowercase', description: 'Force entirely lowercase.', multiplier: 1 },
  { id: 'uppercase', label: 'UPPERCASE', description: 'Force entirely uppercase.', multiplier: 1 },
  { id: 'capitalize', label: 'Capitalize', description: 'First letter uppercase, rest lowercase.', multiplier: 1 },
  { id: 'append-digits-0-9', label: 'Append 0-9', description: 'Append a single trailing digit, 0 through 9.', multiplier: 10 },
  { id: 'append-common-years', label: 'Append common years', description: 'Append a recent year (2018-2026) or "123"/"1234".', multiplier: 11 },
  { id: 'append-common-symbols', label: 'Append common symbols', description: 'Append one of ! @ # $ %.', multiplier: 5 },
  { id: 'leet-speak', label: 'Leet-speak substitution', description: 'a→@, e→3, i→1, o→0, s→$ (applied together as one variant).', multiplier: 1 },
];

const LEET_MAP: Record<string, string> = { a: '@', e: '3', i: '1', o: '0', s: '$' };

function applyLeet(word: string): string {
  return Array.from(word)
    .map((c) => LEET_MAP[c.toLowerCase()] ?? c)
    .join('');
}

const COMMON_SUFFIXES_YEARS = ['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026', '123', '1234'];
const COMMON_SUFFIX_SYMBOLS = ['!', '@', '#', '$', '%'];

/** Generates every enabled variant for one base word. Order is stable so
 * results are reproducible given the same rule selection. */
export function applyRules(word: string, enabled: RuleId[]): string[] {
  const variants = new Set<string>();
  const ruleSet = new Set(enabled);

  if (ruleSet.has('as-is')) variants.add(word);
  if (ruleSet.has('lowercase')) variants.add(word.toLowerCase());
  if (ruleSet.has('uppercase')) variants.add(word.toUpperCase());
  if (ruleSet.has('capitalize')) variants.add(word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
  if (ruleSet.has('leet-speak')) variants.add(applyLeet(word));

  if (ruleSet.has('append-digits-0-9')) {
    for (let d = 0; d <= 9; d += 1) variants.add(`${word}${d}`);
  }
  if (ruleSet.has('append-common-years')) {
    for (const suffix of COMMON_SUFFIXES_YEARS) variants.add(`${word}${suffix}`);
  }
  if (ruleSet.has('append-common-symbols')) {
    for (const symbol of COMMON_SUFFIX_SYMBOLS) variants.add(`${word}${symbol}`);
  }

  if (variants.size === 0) variants.add(word);
  return Array.from(variants);
}

/** Estimated total candidates for a wordlist + rule selection, without
 * actually generating them (de-duplication means the true count can be
 * slightly lower; this is a safe upper-bound estimate shown before running). */
export function estimateRuleExpansion(wordCount: number, enabled: RuleId[]): number {
  if (enabled.length === 0) return wordCount;
  const total = enabled.reduce((sum, id) => sum + (RULES.find((r) => r.id === id)?.multiplier ?? 1), 0);
  return wordCount * Math.max(total, 1);
}
