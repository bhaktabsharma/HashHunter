<div align="center">

# HashHunter

**Analyze. Identify. Understand. Secure.**

A local-first, browser-based hash analysis, password security, cryptography
and security-research toolkit — for bug bounty hunters, penetration
testers, cybersecurity students and digital forensics researchers.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3179C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Built with Vite](https://img.shields.io/badge/Built%20with-Vite-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Deploy to GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages-222?logo=github)](./.github/workflows/deploy.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-6EA8FE?style=flat-square)](https://bhaktabsharma.github.io/HashHunter/)

</div>

> **Project status: feature-complete, built in phases.** Every module below
> is implemented and passes its own test suite — the feature table still
> marks each one explicitly rather than asserting it as a block, since that
> phased, verifiable-as-you-go approach is how this was built and how it
> should keep being extended. Nothing in this README claims a feature works
> unless it's marked ✅.

---

## Why HashHunter

Most hash-identification and cracking tools are command-line, require
installation, or run in locked-down lab VMs. HashHunter puts the tools
security practitioners reach for daily — hash generation, format
identification, encoding/decoding, password strength analysis — into a
single, fast, installable, **entirely client-side** web app. Nothing you
type or upload ever leaves your browser tab: see [`docs/PRIVACY.md`](./docs/PRIVACY.md).

## Feature status

| Module | Status | Notes |
|---|---|---|
| Hash Generator | ✅ Available | MD5, SHA-1/224/256/384/512, SHA3-256/512, SHA-512/256, BLAKE2b/2s, BLAKE3. Text and file input, drag-and-drop, batch file hashing, TXT/CSV export. |
| Hash Identifier | ✅ Available | Structural candidate identification (length, charset, modular-crypt prefixes like bcrypt/Argon2/SHA-crypt) with explicit confidence levels — never a false certainty. |
| Hash Analyzer | ✅ Available | Paste or import a hash list (TXT or simple CSV) — dedupe, occurrence counts, length and likely-format distribution, per-hash candidates, CSV/deduped-TXT export. |
| Password Recovery Lab | ✅ Available | Dictionary attack (rule-based word transformations) and mask/brute-force, both running in a Web Worker with pause/resume/cancel and live progress — the UI never freezes. Limited to algorithms this phase can test directly (MD5, SHA-1/2/3, BLAKE2/3); bcrypt/scrypt/Argon2 are explicitly out of scope here (use the command generators for those locally). |
| Encoding Lab | ✅ Available | Base64, Base64URL, hex, binary, URL percent-encoding, HTML entities, ROT13, Caesar cipher, XOR — all with input validation and clear error messages, not silent garbage output. |
| Password Security Lab | ✅ Available | Strength analyzer (entropy estimate, pattern/common-password detection, policy checklist), password & passphrase generators (secure RNG, 1997-word built-in list), PBKDF2 derivation (real `SubtleCrypto.deriveBits`), salt/token generators, storage-method reference. |
| File Integrity | ✅ Available | Multi-file checksums, verify-against-expected-digest, duplicate detection across a batch, TXT/CSV/JSON manifest export. |
| Cryptography Lab | ✅ Available | AES-256-GCM (random or password-derived key), RSA-OAEP (2048/3072/4096-bit, PEM export), HMAC-SHA256/384/512 (generate + constant-time verify), UUID v4 generator, basic PEM key format inspector. |
| Security Research Utilities | ✅ Available | JWT Inspector (decode + HS256/384/512 and RS256/384/512 signature verify — "none" alg is never accepted), Secret Pattern Detector (masked by default, CSV export), Hash Format Parser (field-level bcrypt/Argon2/shadow-crypt parsing), Cookie Analyzer (Secure/HttpOnly/SameSite heuristics), HTTP Basic Auth decoder, Hashcat/John command-template generators (verified mode numbers, never executed). |
| Hashcat & Wordlist Reference | ✅ Available | A searchable hashcat-mode/John-format reference table, plus a wordlist inspector (dedupe, length/character-class distribution, most-repeated entries). |
| Local Workspace | ✅ Available | Favorites and recently-used tools (localStorage), with export/import/clear. Only tool IDs are stored — never input, hashes, or passwords. A larger IndexedDB-backed result history remains a possible future enhancement. |
| Hash Playground & Education | ✅ Available | Hashing vs. encryption vs. encoding, plus three live demos computed with real SHA-256 each time: the avalanche effect, salted hashing, and a real birthday-paradox hash-collision search — with cross-links to the Password Recovery Lab, Password Security Lab, and Cryptography Lab for the techniques best tried in their own full tools. |
| PWA / offline | ✅ Available | A hand-rolled service worker (runtime caching, not a build-time precache — no added dependency) plus an offline fallback page. Pages/assets are cached the first time they're visited online; first load and updates still need a connection, which the UI states plainly rather than implying otherwise. |

See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) for why things are
split this way and what's next.

## Design

Clean, modern SaaS-developer aesthetic in a light-blue (`#6EA8FE` /
`#3979D8`) and soft-yellow (`#FFD76A`) palette, with light, dark and
system themes, restrained motion (`prefers-reduced-motion` respected),
and a responsive layout down to mobile. Tokens live in
`tailwind.config.js`.

## Getting started

```bash
git clone https://github.com/bhaktabsharma/HashHunter.git
cd HashHunter
npm install
npm run dev
```

### Production build

```bash
npm run build     # type-checks, then builds to ./dist
npm run preview   # serve the production build locally
```

### Quality checks

```bash
npm run typecheck
npm run lint
npm test
```

## Deploying to GitHub Pages

`.github/workflows/deploy.yml` builds and deploys `dist/` on every push to
`main`, using the official `actions/deploy-pages` flow. It sets
`VITE_BASE_PATH` to `/${{ github.event.repository.name }}/` automatically,
so the site is served from the repository's GitHub Pages URL — no manual
base-path editing required (this repo: `https://bhaktabsharma.github.io/HashHunter/`). Enable Pages
once, under **Settings → Pages → Source → GitHub Actions**, and the first
push to `main` deploys it.

## Privacy & security

- [`docs/PRIVACY.md`](./docs/PRIVACY.md) — what runs locally, what (little)
  is stored, and where.
- [`docs/SECURITY.md`](./docs/SECURITY.md) — intended use, reporting a
  vulnerability, and current known limitations.

## Browser compatibility

Built against current Chrome, Firefox, Edge and Safari (desktop and
mobile). Every available module uses only `SubtleCrypto`, standard Web
Workers, and the `<textarea>`-based HTML-entity-decoding technique (see
`docs/ARCHITECTURE.md`) — no experimental browser APIs.

## Contributing

See [`docs/CONTRIBUTING.md`](./docs/CONTRIBUTING.md).

## License

[MIT](./LICENSE)
