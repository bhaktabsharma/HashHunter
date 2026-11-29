import { describe, expect, it } from 'vitest';
import { parseHashFormat } from '../algorithms/hashFormatParser';

describe('parseHashFormat', () => {
  it('extracts bcrypt fields (variant, cost, salt, hash)', () => {
    const result = parseHashFormat('$2b$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW');
    expect(result?.format).toBe('bcrypt');
    expect(result?.fields.find((f) => f.name === 'Cost factor')?.value).toBe('12');
    expect(result?.fields.find((f) => f.name.includes('Salt'))?.value).toHaveLength(22);
  });

  it('extracts sha512crypt fields including explicit rounds', () => {
    const result = parseHashFormat(
      '$6$rounds=5000$GX7BopJZJxPc/KEK$le16UF8I2Anb.rOrn22AUPWvzUETDGefUmAV8AZkGcD',
    );
    expect(result?.format).toContain('SHA-512');
    expect(result?.fields.find((f) => f.name === 'Rounds')?.value).toBe('5000');
  });

  it('extracts Argon2id parameters', () => {
    const result = parseHashFormat(
      '$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHQ$RdescudvJCsgt3ub+b+dWRWJTmaaJObG',
    );
    expect(result?.format).toBe('Argon2');
    expect(result?.fields.find((f) => f.name.includes('Memory'))?.value).toBe('65536');
    expect(result?.fields.find((f) => f.name.includes('Time'))?.value).toBe('3');
    expect(result?.fields.find((f) => f.name.includes('Parallelism'))?.value).toBe('4');
  });

  it('returns null for a bare hex digest with no structured fields', () => {
    expect(parseHashFormat('5d41402abc4b2a76b9719d911017c592')).toBeNull();
  });

  it('returns null for garbage input', () => {
    expect(parseHashFormat('not a hash at all')).toBeNull();
  });
});
