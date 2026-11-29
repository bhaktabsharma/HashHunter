/**
 * Regex-based secret/token pattern detection. This is necessarily a
 * heuristic: it flags strings that MATCH a known shape (AWS key prefixes,
 * JWTs, common vendor token formats), which is neither proof a flagged
 * string is a live, valid credential nor a complete list of every secret
 * format in existence. False positives and false negatives are both
 * expected. Matched values are masked by default in the UI.
 */

export interface SecretPattern {
  id: string;
  label: string;
  regex: RegExp;
  description: string;
}

export const SECRET_PATTERNS: SecretPattern[] = [
  {
    id: 'aws-access-key',
    label: 'AWS Access Key ID',
    regex: /\b(AKIA|ABIA|ACCA|ASIA)[0-9A-Z]{16}\b/g,
    description: 'Matches the fixed-prefix format of AWS access key IDs.',
  },
  {
    id: 'github-token',
    label: 'GitHub Token',
    regex: /\b(ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}\b/g,
    description: 'GitHub personal access token / OAuth / app token prefixes.',
  },
  {
    id: 'google-api-key',
    label: 'Google API Key',
    regex: /\bAIza[0-9A-Za-z\-_]{35}\b/g,
    description: 'Fixed-prefix format used by Google API keys.',
  },
  {
    id: 'slack-token',
    label: 'Slack Token',
    regex: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/g,
    description: 'Slack bot/user/app/refresh token prefixes.',
  },
  {
    id: 'stripe-key',
    label: 'Stripe API Key',
    regex: /\b(sk|pk|rk)_(live|test)_[0-9A-Za-z]{10,}\b/g,
    description: 'Stripe secret/publishable/restricted key prefixes.',
  },
  {
    id: 'private-key-block',
    label: 'Private Key Block',
    regex: /-----BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/g,
    description: 'A PEM private-key header — the key material itself follows.',
  },
  {
    id: 'jwt',
    label: 'JWT',
    regex: /\beyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,
    description: 'A JSON Web Token (decodable, not necessarily a valid/live one — see the JWT Inspector).',
  },
  {
    id: 'generic-api-key-assignment',
    label: 'Generic API Key/Secret Assignment',
    regex: /\b(api[_-]?key|secret|token|access[_-]?key)\s*[:=]\s*["']?[A-Za-z0-9_\-/+]{16,}["']?/gi,
    description: 'A variable-assignment-shaped string that looks like it holds a key or secret.',
  },
  {
    id: 'basic-auth-url',
    label: 'Credentials in a URL',
    regex: /\b[a-zA-Z][a-zA-Z0-9+.-]*:\/\/[^\s/:@]+:[^\s/:@]+@[^\s/]+/g,
    description: 'A URL containing an embedded username:password.',
  },
];

export interface SecretMatch {
  patternId: string;
  patternLabel: string;
  description: string;
  value: string;
  maskedValue: string;
  index: number;
  line: number;
}

export function maskSecret(value: string): string {
  if (value.length <= 8) return '*'.repeat(value.length);
  return `${value.slice(0, 4)}${'*'.repeat(Math.max(value.length - 8, 4))}${value.slice(-4)}`;
}

function lineNumberAt(text: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text[i] === '\n') line += 1;
  }
  return line;
}

export function detectSecrets(text: string): SecretMatch[] {
  const matches: SecretMatch[] = [];
  for (const pattern of SECRET_PATTERNS) {
    const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      matches.push({
        patternId: pattern.id,
        patternLabel: pattern.label,
        description: pattern.description,
        value: match[0],
        maskedValue: maskSecret(match[0]),
        index: match.index,
        line: lineNumberAt(text, match.index),
      });
      if (match[0].length === 0) regex.lastIndex += 1; // guard against zero-width matches
    }
  }
  return matches.sort((a, b) => a.index - b.index);
}
