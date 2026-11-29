# Contributing

Thanks for considering a contribution. HashHunter is built module-by-module;
see `ARCHITECTURE.md` for the current structure and the README's roadmap
table for what's implemented versus planned.

## Getting set up

```bash
git clone https://github.com/USERNAME/HashHunter.git
cd HashHunter
npm install
npm run dev
```

## Before opening a pull request

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

All four must pass. If you add a new hash algorithm or encoding, add a
known-answer test against its officially published test vector (not just
an internal-consistency check) in `src/tests/`.

## Adding a new tool/module

1. Add an entry to `src/app/navigation/nav-items.ts` (this is the single
   source of truth for the sidebar, dashboard cards and global search).
2. Create `src/modules/<your-module>/` with its own component(s) and local
   state. Pure logic (no React) belongs in `src/algorithms/` or
   `src/crypto/` instead, so it stays independently testable.
3. Wire the route in `src/App.tsx`.
4. Add tests for any non-trivial logic.

## Code style

- TypeScript strict mode is on; don't widen it to land a feature.
- No placeholder/fake functionality — if a feature can't be completed in
  a PR, leave it out (and mark it `planned` in `nav-items.ts`) rather than
  shipping a button that doesn't do anything.
- Don't send user input anywhere over the network. This is a hard
  constraint of the project (see `docs/PRIVACY.md`).
