import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { ThemeProvider } from './app/providers/ThemeProvider';
import './index.css';

// HashRouter is used deliberately: GitHub Pages serves a static site with no
// server-side rewrite rules, so a path-based router would 404 on refresh or
// direct navigation to a tool URL (e.g. /hash-generator). Hash-based routes
// (/#/hash-generator) always resolve to index.html first, which is the
// GitHub-Pages-safe routing strategy called for in the project brief.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <HashRouter>
        <App />
      </HashRouter>
    </ThemeProvider>
  </React.StrictMode>,
);

// sw.js is a plain static file (public/), not a Vite module, so it can't
// read import.meta.env.BASE_URL itself — registering it from here, where
// that env var IS available, is what makes the scope correct under the
// GitHub Pages sub-path rather than hardcoding a root-relative "/sw.js"
// that would only work when deployed at a domain root.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      // Registration can fail (unsupported context, insecure origin in
      // some setups) — offline support is a progressive enhancement, not
      // required for the app to function, so this fails silently rather
      // than surfacing an error to the user.
    });
  });
}
