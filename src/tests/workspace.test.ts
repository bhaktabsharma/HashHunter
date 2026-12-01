import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearWorkspace,
  exportWorkspace,
  getFavorites,
  getRecents,
  importWorkspace,
  recordVisit,
  toggleFavorite,
} from '../storage/workspace';

/**
 * The app's `vite.config.ts` test environment is "node" (see
 * hashAlgorithms.test.ts's notes on htmlEntityDecode for why), so there is
 * no real `window`/`localStorage` here by default. storage/workspace.ts
 * guards every access in try/catch specifically so it degrades safely
 * without one (that's tested separately below) — but to verify the
 * actual persistence behavior that matters in a real browser, this file
 * stubs a minimal in-memory localStorage.
 */
function createMemoryLocalStorage(): Storage {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
    clear: () => store.clear(),
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };
}

describe('workspace storage (with a working localStorage)', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { localStorage: createMemoryLocalStorage() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts with no favorites or recents', () => {
    expect(getFavorites()).toEqual([]);
    expect(getRecents()).toEqual([]);
  });

  it('toggling a favorite on then off round-trips correctly', () => {
    expect(toggleFavorite('hash-generator')).toEqual(['hash-generator']);
    expect(getFavorites()).toEqual(['hash-generator']);
    expect(toggleFavorite('hash-generator')).toEqual([]);
    expect(getFavorites()).toEqual([]);
  });

  it('records recent visits most-recent-first and de-duplicates', () => {
    recordVisit('hash-generator');
    recordVisit('encoding-lab');
    const result = recordVisit('hash-generator'); // re-visit moves it back to front
    expect(result).toEqual(['hash-generator', 'encoding-lab']);
  });

  it('caps recents at 8 entries', () => {
    for (let i = 0; i < 12; i += 1) recordVisit(`tool-${i}`);
    expect(getRecents()).toHaveLength(8);
    expect(getRecents()[0]).toBe('tool-11'); // most recent first
  });

  it('exports and re-imports favorites/recents correctly', () => {
    toggleFavorite('aes-panel');
    recordVisit('rsa-panel');
    const exported = exportWorkspace();

    clearWorkspace();
    expect(getFavorites()).toEqual([]);

    importWorkspace(exported);
    expect(getFavorites()).toEqual(['aes-panel']);
    expect(getRecents()).toEqual(['rsa-panel']);
  });

  it('clearWorkspace removes favorites/recents but leaves theme alone', () => {
    toggleFavorite('x');
    recordVisit('y');
    window.localStorage.setItem('hashhunter.theme', 'dark');

    clearWorkspace();

    expect(getFavorites()).toEqual([]);
    expect(getRecents()).toEqual([]);
    expect(window.localStorage.getItem('hashhunter.theme')).toBe('dark');
  });

  it('importWorkspace rejects a non-object payload', () => {
    expect(() => importWorkspace('not an object')).toThrow();
    expect(() => importWorkspace(null)).toThrow();
  });

  it('importWorkspace ignores malformed fields rather than corrupting state', () => {
    toggleFavorite('kept');
    importWorkspace({ favorites: 'not-an-array' });
    // Malformed `favorites` is ignored, so the existing value survives.
    expect(getFavorites()).toEqual(['kept']);
  });
});

describe('workspace storage without a window (degrades safely)', () => {
  it('returns empty defaults rather than throwing when localStorage is unavailable', () => {
    expect(() => getFavorites()).not.toThrow();
    expect(() => getRecents()).not.toThrow();
    expect(getFavorites()).toEqual([]);
  });

  it('toggleFavorite/recordVisit compute a sensible value without crashing even if nothing persists', () => {
    expect(() => toggleFavorite('x')).not.toThrow();
    expect(() => recordVisit('y')).not.toThrow();
  });
});
