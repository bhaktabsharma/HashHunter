import { ShieldCheck, Sparkles } from 'lucide-react';
import { navItems } from '../../app/navigation/nav-items';
import { ToolCard } from '../../components/dashboard/ToolCard';

const APP_VERSION = '0.1.0';

export function Dashboard() {
  const tools = navItems.filter((item) => item.id !== 'dashboard');
  const available = tools.filter((item) => item.status === 'available').length;

  return (
    <div className="space-y-8">
      <section className="glass-panel flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-blue-deep dark:text-brand-blue">
            HashHunter
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Analyze. Identify. Understand. Secure.
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-secondary dark:text-ink-secondary-dark">
            A local-first toolkit for hash analysis, password security and cryptography
            research. Every tool below runs entirely in your browser.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-black/5 bg-white/60 px-4 py-3 text-xs dark:border-white/5 dark:bg-white/[0.03]">
          <ShieldCheck size={18} className="text-brand-blue-deep dark:text-brand-blue" />
          <div>
            <p className="font-medium">Local-only processing</p>
            <p className="text-ink-secondary dark:text-ink-secondary-dark">
              Nothing you enter leaves this browser tab.
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-secondary dark:text-ink-secondary-dark">
            Tools
          </h2>
          <span className="flex items-center gap-1.5 text-xs text-ink-secondary dark:text-ink-secondary-dark">
            <Sparkles size={13} />
            {available} of {tools.length} tools available in this build
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((item) => (
            <ToolCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      <footer className="flex flex-col gap-1 border-t border-black/5 pt-4 text-xs text-ink-secondary dark:border-white/5 dark:text-ink-secondary-dark">
        <span>HashHunter v{APP_VERSION} — open source, MIT licensed.</span>
        <span>Built incrementally: tools marked "Planned" ship in a later phase of development.</span>
      </footer>
    </div>
  );
}
