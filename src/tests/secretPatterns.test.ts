import { describe, expect, it } from 'vitest';
import { detectSecrets, maskSecret } from '../algorithms/secretPatterns';

describe('detectSecrets', () => {
  it('detects an AWS access key ID', () => {
    const matches = detectSecrets('config.key = "AKIAIOSFODNN7EXAMPLE"');
    expect(matches.some((m) => m.patternId === 'aws-access-key')).toBe(true);
  });

  it('detects a GitHub token', () => {
    const matches = detectSecrets('token: ghp_16C7e42F292c6912E7710c838347Ae178B4a');
    expect(matches.some((m) => m.patternId === 'github-token')).toBe(true);
  });

  it('detects a JWT embedded in text', () => {
    const jwt =
      'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U';
    const matches = detectSecrets(`Authorization: Bearer ${jwt}`);
    expect(matches.some((m) => m.patternId === 'jwt')).toBe(true);
  });

  it('detects credentials embedded in a URL', () => {
    const matches = detectSecrets('fetching https://admin:hunter2@internal.example.com/api');
    expect(matches.some((m) => m.patternId === 'basic-auth-url')).toBe(true);
  });

  it('reports the correct line number for a later match', () => {
    const text = 'line one\nline two\nAKIAIOSFODNN7EXAMPLE on line three';
    const matches = detectSecrets(text);
    expect(matches[0].line).toBe(3);
  });

  it('returns no matches for ordinary text', () => {
    expect(detectSecrets('just a normal sentence with no secrets in it')).toHaveLength(0);
  });
});

describe('maskSecret', () => {
  it('keeps the first and last 4 characters and masks the middle', () => {
    const masked = maskSecret('AKIAIOSFODNN7EXAMPLE');
    expect(masked.startsWith('AKIA')).toBe(true);
    expect(masked.endsWith('MPLE')).toBe(true);
    expect(masked).not.toContain('IOSFODNN7EXA');
  });

  it('fully masks very short values', () => {
    expect(maskSecret('short')).toBe('*****');
  });
});
