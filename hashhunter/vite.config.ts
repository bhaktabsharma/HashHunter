import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// GitHub Pages serves project sites from https://USERNAME.github.io/REPOSITORY/
// so every asset reference must be relative to that sub-path rather than the
// domain root. VITE_BASE_PATH is set by the deploy workflow to "/REPOSITORY/";
// locally it falls back to "/" so `npm run dev` still works from the root.
const base = process.env.VITE_BASE_PATH ?? '/';

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: true,
    // Route-level code splitting (React.lazy per module) is planned once
    // there are enough heavy modules — Password Recovery Lab and
    // Cryptography Lab in particular — to make it worth the complexity; see
    // docs/ARCHITECTURE.md. A manualChunks hint isn't useful yet because
    // every current module is imported eagerly from a single small router.
  },
  test: {
    environment: 'node',
    globals: true,
  },
});
