# Architecture

## Status

HashHunter's full module set (see the root `README.md`'s feature table)
is implemented and tested. It was built in phases — this document
describes the real reasons behind each piece, organized the same way it
was built, with "Possible future enhancements" below covering optional
depth rather than missing functionality.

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

## Possible future enhancements

Every module from the original project brief is now implemented (see
"Already built" below and the README's feature table). What's left is
optional depth, not missing functionality:

- A larger **IndexedDB-backed result history** — the Local Workspace
  already covers the "lightweight preferences" half of the brief
  (favorites/recents via localStorage); saved analysis results/custom hash
  collections via IndexedDB would be an addition on top, not a fix.
- Chunked/Web-Worker hashing for very large files in the Hash Generator
  and File Integrity (both currently hash on the main thread; see their
  own notes below).
- Build-time precaching for the service worker (e.g. adopting Workbox) —
  the current hand-rolled runtime-caching approach works but requires a
  page to be visited online once before it's available offline.

## Already built

Everything below was added after the initial scaffold/dashboard/Hash
Generator/Hash Identifier (phase 1), in the order it shipped:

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
- **Password Recovery Lab** (`src/workers/crackWorker.ts` +
  `crackTypes.ts`, `src/algorithms/passwordRules.ts`,
  `src/algorithms/maskGenerator.ts`,
  `src/modules/password-recovery/`) — the only module so far that runs in
  a dedicated Web Worker rather than the main thread, so a large
  dictionary or mask run never freezes the UI:
  - The worker's loop explicitly yields to the event loop (`setTimeout`,
    not just awaiting a microtask-based promise) every `CHUNK_SIZE`
    attempts, specifically so that queued `cancel`/`pause` messages —
    which arrive as macrotasks — actually get a chance to run. A loop that
    only awaits microtasks can starve the message queue indefinitely.
  - Mask/brute-force candidates are produced lazily by a generator
    (`generateMaskCandidates`) and bounded by a user-set `maxAttempts`
    cap — the exact search space is computed as a `BigInt`
    (`maskSearchSpaceSize`) so it's never silently wrong for a mask whose
    space exceeds `Number.MAX_SAFE_INTEGER`, but the tool never tries to
    actually enumerate a space that large.
  - Rule-based transformations (`passwordRules.ts`) are a small, explicit,
    independently-toggleable set (case variants, digit/year/symbol
    suffixes, one leet-speak pass) rather than a general rule-engine DSL —
    easier to audit, at the cost of being less exhaustive than
    Hashcat/John's own rule files.
  - Supported algorithms are deliberately limited to the ones already
    implemented in `crypto/hashAlgorithms.ts` (MD5, SHA family, SHA-3,
    BLAKE2/3) — fast enough to test meaningfully in a browser. bcrypt,
    scrypt, and Argon2 are intentionally excluded here (their whole point
    is to be slow), and the UI says so explicitly, pointing instead to the
    Hashcat/John command generators for running those locally.
  - Because `crackWorker.ts` references `self`/`postMessage` (only valid
    in an actual worker context), it isn't imported directly by the Node-
    based test suite. What's actually worth verifying — that hashing
    candidates and matching them against targets works correctly, for
    both the dictionary+rules path and the mask path — is covered instead
    by `crackIntegration.test.ts`, which drives the same underlying
    functions (`computeHash`, `applyRules`, `generateMaskCandidates`) the
    worker calls, reproducing its core loop without the `postMessage`
    wrapper. The message-passing glue itself (`useCrackWorker.ts`,
    `crackWorker.ts`'s `onmessage` handler) was verified by a successful
    production build, which bundles the worker as its own chunk — real
    runtime exercise of pause/resume/cancel in a browser is the one piece
    of this phase not covered by the automated suite.
- **Hashcat & Wordlist Reference** (`src/algorithms/wordlistAnalysis.ts`,
  `src/modules/reference/`) — a searchable browse view over the same
  `data/crackingReference.ts` table the command generators use, and a
  wordlist inspector (dedupe, length/character-class distribution,
  most-repeated entries) built the same way `hashAnalysis.ts` is.
- **Local Workspace** (`src/storage/workspace.ts`, `src/hooks/
  useWorkspace.ts`, `src/modules/local-workspace/`) — favorites and
  recently-used tools via `localStorage` (lightweight preferences, per the
  project brief's own distinction between localStorage and IndexedDB).
  Every read/write is wrapped in try/catch so the app degrades safely
  (empty favorites/recents, no crash) if storage is unavailable — e.g.
  private browsing or a strict quota — which is exercised directly in
  `workspace.test.ts`'s "without a window" suite. Only tool IDs and an
  ISO timestamp are ever stored here; never a tool's input or output.
- **Hash Playground & Education** (`src/modules/education/`) — short
  explanations paired with live demos computed with the same functions the
  rest of the app uses (`computeHash`, `generateRandomBytes`), not canned
  examples: the avalanche effect (flip one character, see a real SHA-256
  change), salted hashing (three real salted digests of the same
  password), and a real birthday-paradox collision search (truncates
  SHA-256 to 2 hex characters and searches random inputs until two
  collide, which it reliably does in well under the 256-value full space).
  Concepts better demonstrated by a full tool (dictionary/brute-force/
  rainbow tables, HMAC, key derivation) link out to the Password Recovery
  Lab, Password Security Lab, and Cryptography Lab rather than duplicating
  them. This module is almost entirely interactive React components
  calling already-tested functions rather than new pure logic; the one
  extractable pure helper (`diffPercentage`) has its own test, and the
  rest was verified via a successful typecheck/build plus tracing its
  calls against functions the rest of the suite already covers — there's
  no component-rendering test setup (no jsdom/Testing Library) in this
  project.
- **PWA** (`public/sw.js`, `public/offline.html`, registered from
  `src/main.tsx`) — a hand-rolled service worker using **runtime**
  caching rather than a build-time precache manifest (no Workbox/
  vite-plugin-pwa dependency): navigation requests are network-first with
  a cached/offline-page fallback, other GET requests are cache-first with
  a network fallback that populates the cache. This means a page must be
  visited online once before it works offline, and first load / updates
  always need a connection — both stated in the service worker's own
  comments and `public/offline.html` rather than left implicit. The
  service worker is registered with `${import.meta.env.BASE_URL}sw.js`
  specifically so its scope is correct under a GitHub Pages sub-path
  (verified directly in a `VITE_BASE_PATH=/HashHunter/` build, which
  produces `serviceWorker.register("/HashHunter/sw.js")` in the bundled
  output) rather than a root-relative path that would only work when
  deployed at a domain root.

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
