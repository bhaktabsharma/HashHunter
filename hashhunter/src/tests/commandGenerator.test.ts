import { describe, expect, it } from 'vitest';
import { buildHashcatCommand, buildJohnCommand } from '../algorithms/commandGenerator';
import { CRACKING_REFERENCE } from '../data/crackingReference';

const md5 = CRACKING_REFERENCE.find((e) => e.id === 'md5')!;
const sha384 = CRACKING_REFERENCE.find((e) => e.id === 'sha384')!;

describe('buildHashcatCommand', () => {
  it('builds a dictionary attack command with the correct mode and attack flag', () => {
    const cmd = buildHashcatCommand({
      entry: md5,
      hashFile: 'hashes.txt',
      wordlistFile: 'rockyou.txt',
      attackMode: 'dictionary',
    });
    expect(cmd).toBe('hashcat -m 0 -a 0 hashes.txt rockyou.txt');
  });

  it('includes the rules file for dictionary+rules mode', () => {
    const cmd = buildHashcatCommand({
      entry: md5,
      hashFile: 'h.txt',
      wordlistFile: 'w.txt',
      rulesFile: 'best64.rule',
      attackMode: 'dictionary-rules',
    });
    expect(cmd).toContain('-r best64.rule');
  });

  it('uses the mask instead of a wordlist for mask mode', () => {
    const cmd = buildHashcatCommand({
      entry: md5,
      hashFile: 'h.txt',
      wordlistFile: 'w.txt',
      mask: '?u?l?l?l?d?d',
      attackMode: 'mask',
    });
    expect(cmd).toBe('hashcat -m 0 -a 3 h.txt ?u?l?l?l?d?d');
  });

  it('uses the correct mode number for each hash type', () => {
    const cmd = buildHashcatCommand({ entry: sha384, hashFile: 'h.txt', wordlistFile: 'w.txt', attackMode: 'dictionary' });
    expect(cmd).toContain('-m 10800');
  });
});

describe('buildJohnCommand', () => {
  it('builds a dictionary attack command with --format and --wordlist', () => {
    const cmd = buildJohnCommand({ entry: md5, hashFile: 'hashes.txt', wordlistFile: 'rockyou.txt', attackMode: 'dictionary' });
    expect(cmd).toBe('john --format=Raw-MD5 --wordlist=rockyou.txt hashes.txt');
  });

  it('omits --format when the entry has no fixed John format', () => {
    const cmd = buildJohnCommand({ entry: sha384, hashFile: 'h.txt', wordlistFile: 'w.txt', attackMode: 'dictionary' });
    expect(cmd).not.toContain('--format');
  });

  it('uses --mask for mask mode', () => {
    const cmd = buildJohnCommand({ entry: md5, hashFile: 'h.txt', wordlistFile: 'w.txt', mask: '?d?d?d?d', attackMode: 'mask' });
    expect(cmd).toContain('--mask=?d?d?d?d');
  });
});
