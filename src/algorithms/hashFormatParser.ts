/**
 * Field-level parsing for structured password hash formats — goes one
 * step past Hash Identifier's format candidates by extracting the actual
 * named components (algorithm id, cost/rounds, salt, hash) a given
 * structured format carries. Only formats with self-describing structure
 * (modular crypt format and similar) can be parsed this way; a bare hex
 * digest has no fields to extract, which this reports explicitly rather
 * than guessing.
 */

export interface ParsedField {
  name: string;
  value: string;
  note?: string;
}

export interface HashFormatParseResult {
  format: string;
  fields: ParsedField[];
}

type Parser = (input: string) => HashFormatParseResult | null;

const parseBcrypt: Parser = (input) => {
  const m = input.match(/^\$(2[aby]?)\$(\d{2})\$([./A-Za-z0-9]{22})([./A-Za-z0-9]{31})$/);
  if (!m) return null;
  return {
    format: 'bcrypt',
    fields: [
      { name: 'Variant', value: `$${m[1]}$`, note: m[1] === '2y' ? 'PHP-specific variant' : undefined },
      { name: 'Cost factor', value: m[2], note: `2^${Number(m[2])} = ${2 ** Number(m[2])} rounds` },
      { name: 'Salt (base64, custom alphabet)', value: m[3] },
      { name: 'Hash (base64, custom alphabet)', value: m[4] },
    ],
  };
};

const parseShaCrypt: Parser = (input) => {
  const m = input.match(/^\$(5|6)\$(rounds=(\d+)\$)?([./A-Za-z0-9]{1,16})\$([./A-Za-z0-9]+)$/);
  if (!m) return null;
  return {
    format: m[1] === '6' ? 'SHA-512 crypt ($6$)' : 'SHA-256 crypt ($5$)',
    fields: [
      { name: 'Algorithm id', value: `$${m[1]}$` },
      { name: 'Rounds', value: m[3] ?? '5000 (default, not shown in hash)' },
      { name: 'Salt', value: m[4] },
      { name: 'Hash', value: m[5] },
    ],
  };
};

const parseArgon2: Parser = (input) => {
  const m = input.match(
    /^\$(argon2(?:id|i|d))\$v=(\d+)\$m=(\d+),t=(\d+),p=(\d+)\$([A-Za-z0-9+/]+={0,2})\$([A-Za-z0-9+/]+={0,2})$/,
  );
  if (!m) return null;
  return {
    format: 'Argon2',
    fields: [
      { name: 'Variant', value: m[1] },
      { name: 'Version', value: m[2] },
      { name: 'Memory cost (KiB)', value: m[3] },
      { name: 'Time cost (iterations)', value: m[4] },
      { name: 'Parallelism', value: m[5] },
      { name: 'Salt (base64)', value: m[6] },
      { name: 'Hash (base64)', value: m[7] },
    ],
  };
};

const parseMd5Crypt: Parser = (input) => {
  const m = input.match(/^\$1\$([./A-Za-z0-9]{1,8})\$([./A-Za-z0-9]{22})$/);
  if (!m) return null;
  return {
    format: 'MD5 crypt ($1$)',
    fields: [
      { name: 'Algorithm id', value: '$1$', note: 'Legacy — considered weak' },
      { name: 'Salt', value: m[1] },
      { name: 'Hash', value: m[2] },
    ],
  };
};

const parsePbkdf2CryptStyle: Parser = (input) => {
  const m = input.match(/^\$pbkdf2(-sha\d+)?\$(\d+)\$([./A-Za-z0-9+]+)\$([./A-Za-z0-9+]+)$/);
  if (!m) return null;
  return {
    format: 'PBKDF2 (crypt-style)',
    fields: [
      { name: 'Hash function', value: m[1] ? m[1].slice(1) : 'sha1 (default)' },
      { name: 'Iterations', value: m[2] },
      { name: 'Salt', value: m[3] },
      { name: 'Hash', value: m[4] },
    ],
  };
};

const PARSERS: Parser[] = [parseBcrypt, parseShaCrypt, parseArgon2, parseMd5Crypt, parsePbkdf2CryptStyle];

export function parseHashFormat(input: string): HashFormatParseResult | null {
  const trimmed = input.trim();
  for (const parser of PARSERS) {
    const result = parser(trimmed);
    if (result) return result;
  }
  return null;
}
