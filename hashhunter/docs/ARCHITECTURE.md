# Architecture

## Status

HashHunter is being built in phases (see the root `README.md` → "Project status").
This document describes what actually exists today, not the full target
feature set — the full module list lives in the README's roadmap table.

## Stack and why

| Choice | Reason |
|---|---|
| Vite + React + TypeScript | Fast dev server, small static output, first-class GitHub Pages support, strong typing for crypto code where correctness matters. |
| Tailwind CSS | Expresses the design tokens (color, radius, shadow) directly in `tailwind.config.js` so the light-blue/soft-yellow identity stays consistent without a separate CSS-in-JS layer. |
| `react-router-dom` `HashRouter` | GitHub Pages has no server-side rewrite rules. A path-based router 404s on refresh or direct navigation to e.g. `/hash-generator`; hash-based routes (`/#/hash-generator`) always resolve to `index.html` first. |
| `@noble/hashes` | Web Crypto's `SubtleCrypto.digest()` only implements SHA-1/256/384/512 natively. There is no browser API for MD5, SHA-224, SHA-3, SHA-512/256, or BLAKE2/3, so a pure-JS, audited, zero-dependency library fills the gap honestly instead of mislabeling library output as "native." |
| `lucide-react` | Consistent icon set matching the rest of the design system. |

## Routing and GitHub Pages

`vite.config.ts` reads `VITE_BASE_PATH` at build time. The deploy workflow
sets it to `/${{ github.event.repository.name }}/`, so the build is never
hardcoded to a repository named `HashHunter` — forking or renaming the repo
needs no code change.

## Module boundaries

- `src/crypto/` — real algorithm implementations only (Web Crypto wrappers,
  `@noble/hashes` wrappers). No UI imports here.
- `src/algorithms/` — pure, UI-independent logic that isn't a cryptographic
  primitive itself (hash *identification* heuristics, future rule-based
  password transformations, etc).
- `src/modules/<name>/` — one folder per tool, owning its own components and
  state. A module never reaches into another module's internals.
- `src/app/` — shell concerns: routing layout, navigation data, the theme
  provider. `nav-items.ts` is the single source of truth for the sidebar,
  the dashboard cards, and global search, so a new tool is registered once.
- `src/components/` — presentational pieces shared across modules
  (`CopyButton`, `EmptyState`, `ToolCard`).

## Honesty about "planned" tools

`nav-items.ts` lists every module from the original project brief, including
ones not yet built, with `status: 'planned'`. They render disabled in the
sidebar/dashboard with a "Planned" badge rather than linking to a page that
pretends to work. This is deliberate: a disabled, clearly-labeled entry is
honest about project status; a live link to a non-functional screen is not.

## Planned, not yet built

- **Password Recovery Lab** — needs a Web Worker architecture (chunked
  dictionary iteration, cancellation, progress reporting) so it doesn't
  freeze the main thread; this is a bigger unit of work than the modules
  shipped so far and is scoped separately.
- **Hashcat & Wordlist Reference** (standalone mode/format browser and a
  wordlist inspector) and **Local Workspace** (IndexedDB history) — see
  the README roadmap table for current status of each.

## Already built (beyond phase 1)

- **Password Security Lab** (`src/algorithms/passwordStrength.ts`,
  `src/crypto/generators.ts`, `src/crypto/kdf.ts`,
  `src/modules/password-security/`) — a heuristic strength analyzer
  (length/class-based entropy estimate, sequential/repeated/keyboard
  pattern detection, a small illustrative common-password list, a policy
  checklist), secure password/passphrase generators, and a real PBKDF2
  derivation demo via `SubtleCrypto.deriveBits`. `src/data/wordlist.ts`
  is HashHunter's own curated 1997-word list (generated, deduplicated and
  validated programmatically before being embedded — not the official EFF
  Diceware list) for passphrase generation.
- **File Integrity** (`src/algorithms/fileIntegrity.ts`,
  `src/modules/file-integrity/`) — multi-file checksumming reusing
  `crypto/hashAlgorithms.ts`, verify-against-expected-digest, duplicate
  detection within a batch (flagged by a single chosen algorithm's
  digest, never claimed as a bitwise comparison), and TXT/CSV/JSON
  manifest export.
- **Cryptography Lab** (`src/crypto/aes.ts`, `src/crypto/rsa.ts`,
  `src/crypto/hmac.ts`, `src/modules/cryptography-lab/`) — AES-256-GCM
  (random or PBKDF2-password-derived key, 600,000 iterations, authenticated
  so tampered/wrong-key decryption throws rather than returning garbage),
  RSA-OAEP key generation with SPKI/PKCS8 PEM export and a documented
  plaintext-size limit (`maxOaepPlaintextBytes`), and HMAC using
  `SubtleCrypto.verify`'s constant-time comparison rather than a `===`
  string compare (relevant because HMAC checks are a timing-attack
  target). `MiscTools.tsx` adds a UUID v4 generator and a PEM inspector
  that checks header/DER framing only — not a full ASN.1 parse.
- **Security Research Utilities** (`src/algorithms/jwt.ts`,
  `secretPatterns.ts`, `hashFormatParser.ts`, `cookieAnalyzer.ts`,
  `basicAuth.ts`, `commandGenerator.ts`, `src/data/crackingReference.ts`,
  `src/modules/security-research/`) — six tabs:
  - **JWT Inspector**: decoding needs no key and proves nothing about
    authenticity (stated explicitly in the UI); signature verification is
    separate and supports only HS256/384/512 and RS256/384/512 — an
    `alg: none` token is never treated as valid, and unsupported
    algorithms report that plainly rather than silently passing or
    failing.
  - **Secret Pattern Detector**: regex-based, masked by default; findings
    are explicitly framed as pattern matches, not proof of a live/valid
    credential.
  - **Hash Format Parser**: extracts named fields (cost, salt, memory/time/
    parallelism, etc.) from structured formats — a bare hex digest has no
    fields to extract and this says so rather than guessing.
  - **Cookie Analyzer**: static text inspection; findings are phrased as
    "worth checking," never as confirmed vulnerabilities.
  - **HTTP Basic Auth Decoder**: local-only, password masked by default.
  - **Command Generators**: hashcat mode numbers and John format strings
    in `data/crackingReference.ts` were verified against hashcat's own
    benchmark/example-hash output and commonly documented John formats
    before being hardcoded (not guessed); entries with no single agreed
    John format say so and point to `--list=formats` instead of inventing
    one. Generated commands are templates only — HashHunter never executes
    them or touches real files.

- **Hash Analyzer** (`src/algorithms/hashAnalysis.ts` +
  `src/modules/hash-analyzer/`) builds directly on `identifyHash` from the
  Hash Identifier: it parses a pasted/imported list, dedupes with an
  occurrence count per unique hash, and buckets both by exact character
  length and by each hash's top identification candidate.
- **Encoding Lab** (`src/algorithms/encoding.ts` +
  `src/modules/encoding-lab/`) implements Base64, Base64URL, hex, binary,
  URL percent-encoding, HTML entities, ROT13, Caesar and XOR. Every decode
  path validates its input shape and throws a specific error rather than
  returning best-effort garbage; the UI surfaces that message inline. XOR
  and Caesar/ROT13 are explicitly labeled as classical/reversible, not
  encryption — real confidentiality is the Cryptography Lab's job, later.

## Testing

`src/tests/` holds Vitest suites. `hashAlgorithms.test.ts` checks every
implemented algorithm against its officially published test vector (NIST
FIPS 180-4, FIPS 202, RFC 7693 Appendix A/B, and the BLAKE3 reference
implementation's test vectors) rather than only checking internal
consistency — a hash function can be internally consistent and still be
wrong. `encoding.test.ts` round-trips every transform and checks known
vectors; `hashAnalysis.test.ts` checks dedupe/grouping logic.

The Vitest environment is `node` (see `vite.config.ts`), which has no
`document`. `htmlEntityDecode` uses a `<textarea>` element (the standard,
script-safe way to decode HTML entities) and so isn't covered by the
automated suite — it's been verified manually in-browser instead. If a
jsdom-backed test environment is added later for UI/component tests, this
would be a natural first function to add a decode test for.

The tests have already paid for themselves once: `generators.test.ts`
caught a real infinite loop in the secure-random-integer helper used by
the passphrase generator (its single-byte rejection sampling only worked
correctly for pool sizes ≤ 256, and the 1997-word list exceeded that).
It's fixed now and covered by a test, but it's a reminder that "it
compiles and the happy path looks right" is not the same as "it's
correct" for anything involving randomness or edge-case ranges.
