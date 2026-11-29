# Security Policy

## Scope and intent

HashHunter is an educational and authorized-security-testing toolkit:
hash generation/identification, and — in later phases — password-strength
analysis, authorized offline password-recovery testing against hashes you
are entitled to test, and cryptography utilities. It is built for bug
bounty hunters, penetration testers, students and researchers operating
within the law and with proper authorization. It is not, and must not be
used as, a tool for unauthorized access to systems or accounts.

## Reporting a vulnerability

If you find a security issue in HashHunter itself (e.g. a way the app
could leak input, a dependency with a known CVE, an XSS vector), please
open a private security advisory on the repository (GitHub → Security →
Advisories) rather than a public issue, so it can be fixed before details
are public.

## What "secure" means for a client-only app

- All algorithm implementations are either the browser's own
  `SubtleCrypto` or the audited `@noble/hashes` package — HashHunter does
  not implement cryptographic primitives from scratch.
- Legacy/broken algorithms (MD5, SHA-1, NTLM, etc.) are included because
  identifying and demonstrating their weaknesses is a core educational
  purpose of the project. The UI does not present them as safe choices for
  new systems.
- Dependencies are kept to a minimal, well-maintained set and are expected
  to be reviewed with `npm audit` before each release (tracked as a CI
  step as the project matures past this phase).

## Known limitations (current phase)

- Large-file hashing in the Hash Generator runs on the main thread; very
  large files can briefly pause the interface. Chunked/Web-Worker hashing
  is planned (see `ARCHITECTURE.md`).
- Hash identification is structural (length, charset, known prefixes) and
  is never a verified identification — this is stated in the UI itself,
  not only here.
