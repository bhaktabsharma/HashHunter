/**
 * Local Workspace: favorites and recently-used tools, persisted to
 * localStorage (lightweight preferences — not the larger IndexedDB-backed
 * history described in the project brief, which remains a later
 * enhancement; see docs/ARCHITECTURE.md). Only tool IDs and timestamps are
 * stored here — never input values, hashes, passwords, or any other tool
 * output.
 */

const FAVORITES_KEY = 'hashhunter.favorites';
const RECENTS_KEY = 'hashhunter.recents';
const MAX_RECENTS = 8;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private browsing, quota) — the workspace
    // is a convenience, not critical functionality, so fail silently.
  }
}

export function getFavorites(): string[] {
  return readJson<string[]>(FAVORITES_KEY, []);
}

export function toggleFavorite(toolId: string): string[] {
  const current = getFavorites();
  const next = current.includes(toolId) ? current.filter((id) => id !== toolId) : [...current, toolId];
  writeJson(FAVORITES_KEY, next);
  return next;
}

export function getRecents(): string[] {
  return readJson<string[]>(RECENTS_KEY, []);
}

export function recordVisit(toolId: string): string[] {
  const current = getRecents().filter((id) => id !== toolId);
  const next = [toolId, ...current].slice(0, MAX_RECENTS);
  writeJson(RECENTS_KEY, next);
  return next;
}

export interface WorkspaceExport {
  favorites: string[];
  recents: string[];
  theme: string | null;
  exportedAt: string;
}

export function exportWorkspace(): WorkspaceExport {
  return {
    favorites: getFavorites(),
    recents: getRecents(),
    theme: window.localStorage.getItem('hashhunter.theme'),
    exportedAt: new Date().toISOString(),
  };
}

export function importWorkspace(data: unknown): void {
  if (typeof data !== 'object' || data === null) throw new Error('Not a valid workspace export.');
  const obj = data as Partial<WorkspaceExport>;
  if (Array.isArray(obj.favorites)) writeJson(FAVORITES_KEY, obj.favorites);
  if (Array.isArray(obj.recents)) writeJson(RECENTS_KEY, obj.recents);
  if (typeof obj.theme === 'string') window.localStorage.setItem('hashhunter.theme', obj.theme);
}

export function clearWorkspace(): void {
  window.localStorage.removeItem(FAVORITES_KEY);
  window.localStorage.removeItem(RECENTS_KEY);
  // Theme preference is deliberately left alone — "clear workspace" means
  // forget usage history, not reset display settings the user chose.
}
