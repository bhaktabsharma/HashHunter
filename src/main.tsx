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
