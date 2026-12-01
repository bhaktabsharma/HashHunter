# Privacy

HashHunter is local-first by design.

- **No network calls carry your input.** Hashing, identification, encoding/
  decoding, and cryptography all run with browser-native APIs
  (`SubtleCrypto`) or in-page JavaScript (`@noble/hashes`). The Password
  Recovery Lab's dictionary/mask attacks run in a dedicated Web Worker —
  still entirely in your browser, just off the main thread so the
  interface stays responsive. Nothing you type or upload is sent to a
  server — there isn't one.
- **No backend.** The deployed site is static files served by GitHub Pages.
  There is no API to send data to, by design (see `ARCHITECTURE.md`).
- **No account, no tracking.** There is no login, no analytics script, and
  no third-party request beyond the few pinned CDN script/font hosts needed
  to load the page itself.
- **Local storage usage today:** your theme preference (`hashhunter.theme`),
  and the Local Workspace's favorites/recently-used tool list
  (`hashhunter.favorites` / `hashhunter.recents` — tool names only, never
  input, hashes, passwords, or any other tool output). A "Clear all local
  data" control is available on the Local Workspace page.
- **Offline caching:** the service worker (`public/sw.js`) caches only the
  app's own static files (HTML/JS/CSS/icons) — the same files every
  visitor gets — never anything you type into a tool, which never leaves
  the page as a network request in the first place.
- **Possible future enhancement:** a larger, IndexedDB-backed result
  history (saved analyses, custom hash collections) remains optional —
  see `docs/ARCHITECTURE.md`. It would not store passwords, private keys,
  or recovered credentials by default.

If you find a place where this document doesn't match what the code
actually does, please open an issue — that's a bug in either the code or
this document.
