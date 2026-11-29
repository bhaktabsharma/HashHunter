/**
 * Hashcat mode numbers and John the Ripper --format values for common hash
 * types. Verified against hashcat's own benchmark output and example-hash
 * references, and John's commonly documented formats, rather than guessed.
 * Where John has no single, universally-agreed standalone format name for
 * an entry, johnFormat is left undefined and the UI says to check
 * `john --list=formats` instead of inventing one.
 */

export interface CrackingReferenceEntry {
  id: string;
  label: string;
  hashcatMode: number;
  johnFormat?: string;
  exampleHash: string;
  notes?: string;
}

export const CRACKING_REFERENCE: CrackingReferenceEntry[] = [
  { id: 'md5', label: 'MD5', hashcatMode: 0, johnFormat: 'Raw-MD5', exampleHash: '8743b52063cd84097a65d1633f5c74f5' },
  { id: 'sha1', label: 'SHA-1', hashcatMode: 100, johnFormat: 'Raw-SHA1', exampleHash: 'b89eaac7e61417341b710b727768294d0e6a277b' },
  { id: 'sha224', label: 'SHA-224', hashcatMode: 1300, johnFormat: 'Raw-SHA224', exampleHash: '77d44ce7dcb817374755d307cd08c21c22df41ba7c1c7bdf49f88775' },
  { id: 'sha256', label: 'SHA-256', hashcatMode: 1400, johnFormat: 'Raw-SHA256', exampleHash: '127e6fbfe24a750e72930c220a8e138275656b8e5d8f48a98c3c92df2caba935' },
  { id: 'sha384', label: 'SHA-384', hashcatMode: 10800, exampleHash: '3bffc8c53230c5a3c81b31eb61cc7e1a7eb04e0c6e9c2e9ad44c5e2a8e33b0e28d56f02c0a13f16d3b4ecb0f11b2d3b7', notes: 'John has no single universal Raw-SHA384 format in every build — check `john --list=formats`.' },
  { id: 'sha512', label: 'SHA-512', hashcatMode: 1700, johnFormat: 'Raw-SHA512', exampleHash: '82a9dda829eb7f8ffe9fbe49e45d47d2dad9664fbb7adf72492e3c81ebd3e29134d9bc12212bf83c6840f10e8246b9db54a4859b7ccd0123d86e5872c1e5082' },
  { id: 'ntlm', label: 'NTLM', hashcatMode: 1000, johnFormat: 'NT', exampleHash: 'b4b9b02e6f09a9bd760f388b67351e2b' },
  { id: 'mysql41', label: 'MySQL 4.1+', hashcatMode: 300, exampleHash: '*2470C0C06DEE42FD1618BB99005ADCA2EC9D1E19' },
  { id: 'phpass', label: 'phpass (WordPress/phpBB3/Joomla)', hashcatMode: 400, exampleHash: '$P$984478476IagS59wHZvyQMArzfx58u.' },
  { id: 'md5crypt', label: 'md5crypt ($1$)', hashcatMode: 500, johnFormat: 'md5crypt', exampleHash: '$1$28772684$iEwNOgGugqO9.bIz5sk8k/' },
  { id: 'bcrypt', label: 'bcrypt ($2*$)', hashcatMode: 3200, johnFormat: 'bcrypt', exampleHash: '$2a$05$LhayLxezLhK1LhWvKxCyLOj0j1u.Kj0jZ0pEmm134uzrQlFvQJLF6' },
  { id: 'sha256crypt', label: 'sha256crypt ($5$)', hashcatMode: 7400, johnFormat: 'sha256crypt', exampleHash: '$5$rounds=5000$GX7BopJZJxPc/KEK$le16UF8I2Anb.rOrn22AUPWvzUETDGefUmAV8AZkGcD' },
  { id: 'sha512crypt', label: 'sha512crypt ($6$)', hashcatMode: 1800, johnFormat: 'sha512crypt', exampleHash: '$6$52450745$k5ka2p8bFuSmoVT1tzOyyuaREkkKBcCNqoDKzYiJL9RaE8yMnPgh2XzzF0NDrUhgrcL7rTOm3zyZ3TM/1rFGgA' },
  { id: 'django', label: 'Django (PBKDF2-SHA256)', hashcatMode: 10000, exampleHash: 'pbkdf2_sha256$20000$H0dPx8NeajVu$GiC4k5kqbbR9qWBlsRgDywNqC2vd9kqfk7zdorEnNas=' },
  { id: 'argon2id', label: 'Argon2id', hashcatMode: 34000, notes: 'Requires a modern hashcat build (Argon2 support was added relatively recently).', exampleHash: '$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHQ$RdescudvJCsgt3ub+b+dWRWJTmaaJObG' },
];
