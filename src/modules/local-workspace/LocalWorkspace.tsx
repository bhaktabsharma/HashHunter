import { useRef, useState } from 'react';
import { AlertTriangle, Download, Star, Trash2, UploadCloud } from 'lucide-react';
import { navItems } from '../../app/navigation/nav-items';
import { useWorkspace } from '../../hooks/useWorkspace';
import { clearWorkspace, exportWorkspace, importWorkspace } from '../../storage/workspace';
import { downloadTextFile } from '../../utils/download';
import { EmptyState } from '../../components/common/EmptyState';

export function LocalWorkspace() {
  const { favorites, recents, toggleFavorite, refresh } = useWorkspace();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importedOk, setImportedOk] = useState(false);

  const favoriteItems = favorites.map((id) => navItems.find((i) => i.id === id)).filter(Boolean);
  const recentItems = recents.map((id) => navItems.find((i) => i.id === id)).filter(Boolean);

  function handleExport() {
    downloadTextFile('hashhunter-workspace.json', JSON.stringify(exportWorkspace(), null, 2), 'application/json');
  }

  function handleImportFile(file: File) {
    setImportError(null);
    setImportedOk(false);
    file
      .text()
      .then((text) => {
        importWorkspace(JSON.parse(text));
        refresh();
        setImportedOk(true);
      })
      .catch((err) => setImportError(err instanceof Error ? err.message : 'Could not import this file.'));
  }

  function handleClear() {
    clearWorkspace();
    refresh();
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Local Workspace</h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Favorites and recently-used tools, stored only in this browser's local storage.
          HashHunter never saves passwords, private keys, recovered credentials, or any other
          tool input/output here — only which tools you've starred or opened.
        </p>
      </header>

      <section className="glass-panel space-y-3 p-5">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
          <Star size={14} /> Favorites
        </h2>
        {favoriteItems.length === 0 ? (
          <EmptyState icon={Star} title="No favorites yet" description="Star a tool from the dashboard to pin it here." />
        ) : (
          <div className="space-y-1">
            {favoriteItems.map(
              (item) =>
                item && (
                  <div key={item.id} className="flex items-center justify-between rounded-lg bg-black/[0.02] px-3 py-2 text-sm dark:bg-white/[0.03]">
                    <span>{item.label}</span>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id)}
                      className="text-xs text-ink-secondary hover:text-red-600 dark:text-ink-secondary-dark dark:hover:text-red-400"
                    >
                      Remove
                    </button>
                  </div>
                ),
            )}
          </div>
        )}
      </section>

      <section className="glass-panel space-y-3 p-5">
        <h2 className="text-sm font-semibold">Recently used</h2>
        {recentItems.length === 0 ? (
          <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">Nothing opened yet.</p>
        ) : (
          <div className="space-y-1">
            {recentItems.map(
              (item) =>
                item && (
                  <div key={item.id} className="rounded-lg bg-black/[0.02] px-3 py-2 text-sm dark:bg-white/[0.03]">
                    {item.label}
                  </div>
                ),
            )}
          </div>
        )}
      </section>

      <section className="glass-panel space-y-3 p-5">
        <h2 className="text-sm font-semibold">Export, import, and clear</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-3 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
          >
            <Download size={13} /> Export settings
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-3 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
          >
            <UploadCloud size={13} /> Import settings
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) handleImportFile(file);
              event.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
          >
            <Trash2 size={13} /> Clear all local data
          </button>
        </div>
        {importError && (
          <div className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400">
            <AlertTriangle size={13} className="mt-0.5 shrink-0" />
            {importError}
          </div>
        )}
        {importedOk && <p className="text-xs text-emerald-600 dark:text-emerald-400">Imported successfully.</p>}
      </section>
    </div>
  );
}
