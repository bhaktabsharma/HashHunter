# Privacy

HashHunter is local-first by design.

- **No network calls carry your input.** Hashing, identification and (in
  later phases) encoding/decoding and cryptography all run with browser-
  native APIs (`SubtleCrypto`) or in-page JavaScript (`@noble/hashes`).
  Nothing you type or upload is sent to a server — there isn't one.
- **No backend.** The deployed site is static files served by GitHub Pages.
  There is no API to send data to, by design (see `ARCHITECTURE.md`).
- **No account, no tracking.** There is no login, no analytics script, and
  no third-party request beyond the few pinned CDN script/font hosts needed
  to load the page itself.
- **Local storage usage today:** only your theme preference
  (`localStorage` key `hashhunter.theme`). No hash input, file content, or
  result is currently persisted anywhere.
- **Planned local workspace (not yet built):** a future phase adds optional
  history (recent tools, recent non-sensitive results) using IndexedDB,
  entirely on-device, with a visible "clear all local data" control. It will
  not store passwords, private keys, or recovered credentials by default.

If you find a place where this document doesn't match what the code
actually does, please open an issue — that's a bug in either the code or
this document.
