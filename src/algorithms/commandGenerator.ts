import type { CrackingReferenceEntry } from '../data/crackingReference';

export type AttackMode = 'dictionary' | 'dictionary-rules' | 'mask' | 'combinator';

export interface CommandOptions {
  entry: CrackingReferenceEntry;
  hashFile: string;
  wordlistFile: string;
  rulesFile?: string;
  mask?: string;
  attackMode: AttackMode;
}

/**
 * Builds hashcat / John the Ripper command *templates* only — HashHunter
 * never executes these. Filenames are placeholders the user fills in; this
 * never reads, uploads, or otherwise touches real files.
 */
export function buildHashcatCommand(options: CommandOptions): string {
  const { entry, hashFile, wordlistFile, rulesFile, mask, attackMode } = options;
  const parts = ['hashcat', `-m ${entry.hashcatMode}`];

  switch (attackMode) {
    case 'dictionary':
      parts.push('-a 0', hashFile, wordlistFile);
      break;
    case 'dictionary-rules':
      parts.push('-a 0', hashFile, wordlistFile);
      if (rulesFile) parts.push(`-r ${rulesFile}`);
      break;
    case 'mask':
      parts.push('-a 3', hashFile, mask || '?a?a?a?a?a?a?a?a');
      break;
    case 'combinator':
      parts.push('-a 1', hashFile, wordlistFile, wordlistFile);
      break;
  }
  return parts.join(' ');
}

export function buildJohnCommand(options: CommandOptions): string {
  const { entry, hashFile, wordlistFile, rulesFile, mask, attackMode } = options;
  const parts = ['john'];
  if (entry.johnFormat) parts.push(`--format=${entry.johnFormat}`);

  switch (attackMode) {
    case 'dictionary':
      parts.push(`--wordlist=${wordlistFile}`, hashFile);
      break;
    case 'dictionary-rules':
      parts.push(`--wordlist=${wordlistFile}`, `--rules${rulesFile ? `=${rulesFile}` : ''}`, hashFile);
      break;
    case 'mask':
      parts.push(`--mask=${mask || '?a?a?a?a?a?a?a?a'}`, hashFile);
      break;
    case 'combinator':
      parts.push(`--wordlist=${wordlistFile}`, '--rules', hashFile);
      break;
  }
  return parts.join(' ');
}
