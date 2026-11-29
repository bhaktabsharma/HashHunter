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

</div>

> **Project status: early, phased build.** This repository does not yet
> implement every module described below — seeing the full plan up front is
> more useful than discovering it piecemeal. The feature table marks exactly
> what works today. Nothing in this README claims a feature works unless
> it's marked ✅.

## ⚡ Live Website

> **[🔗 View Live Website](https://bhaktabsharma.github.io/HashHunter/)**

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
| Password Recovery Lab | 🕒 Planned | Authorized offline dictionary/mask/rule-based recovery testing via Web Workers, with cancellation and progress reporting. |
| Encoding Lab | ✅ Available | Base64, Base64URL, hex, binary, URL percent-encoding, HTML entities, ROT13, Caesar cipher, XOR — all with input validation and clear error messages, not silent garbage output. |
| Password Security Lab | ✅ Available | Strength analyzer (entropy estimate, pattern/common-password detection, policy checklist), password & passphrase generators (secure RNG, 1997-word built-in list), PBKDF2 derivation (real `SubtleCrypto.deriveBits`), salt/token generators, storage-method reference. |
| File Integrity | ✅ Available | Multi-file checksums, verify-against-expected-digest, duplicate detection across a batch, TXT/CSV/JSON manifest export. |
| Cryptography Lab | ✅ Available | AES-256-GCM (random or password-derived key), RSA-OAEP (2048/3072/4096-bit, PEM export), HMAC-SHA256/384/512 (generate + constant-time verify), UUID v4 generator, basic PEM key format inspector. |
| Security Research Utilities | ✅ Available | JWT Inspector (decode + HS256/384/512 and RS256/384/512 signature verify — "none" alg is never accepted), Secret Pattern Detector (masked by default, CSV export), Hash Format Parser (field-level bcrypt/Argon2/shadow-crypt parsing), Cookie Analyzer (Secure/HttpOnly/SameSite heuristics), HTTP Basic Auth decoder, Hashcat/John command-template generators (verified mode numbers, never executed). |
| Hashcat & Wordlist Reference | 🕒 Planned | A browsable mode/format reference and a wordlist inspector (stats, duplicate detection, character distribution) — the command generators themselves already ship under Security Research Utilities above. |
| Local Workspace | 🕒 Planned | Opt-in local history via IndexedDB; clears entirely on request. |
| PWA / offline | 🕒 Planned | Manifest and icon ship today; service worker and offline caching are a later phase. |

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
git clone https://github.com/USERNAME/HashHunter.git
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
so the site works at `https://USERNAME.github.io/REPOSITORY/` whatever the
repository is named — no manual base-path editing required. Enable Pages
once, under **Settings → Pages → Source → GitHub Actions**, and the first
push to `main` deploys it.

## Privacy & security

- [`docs/PRIVACY.md`](./docs/PRIVACY.md) — what runs locally, what (little)
  is stored, and where.
- [`docs/SECURITY.md`](./docs/SECURITY.md) — intended use, reporting a
  vulnerability, and current known limitations.

## Browser compatibility

Built against current Chrome, Firefox, Edge and Safari (desktop and
mobile). Every available module uses only `SubtleCrypto`, standard
JavaScript and the `<textarea>`-based HTML-entity-decoding technique
(see `docs/ARCHITECTURE.md`) — no experimental browser APIs.

## Contributing

See [`docs/CONTRIBUTING.md`](./docs/CONTRIBUTING.md).

## License

[MIT](./LICENSE)
