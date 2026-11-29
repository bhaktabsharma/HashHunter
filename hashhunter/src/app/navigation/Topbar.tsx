import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Laptop, Menu, Moon, Search, Sun, X } from 'lucide-react';
import clsx from 'clsx';
import { navItems } from './nav-items';
import { useTheme } from '../providers/ThemeProvider';

interface TopbarProps {
  onOpenMobileNav: () => void;
}

const THEME_OPTIONS = [
  { value: 'light', icon: Sun, label: 'Light theme' },
  { value: 'dark', icon: Moon, label: 'Dark theme' },
  { value: 'system', icon: Laptop, label: 'Match system theme' },
] as const;

export function Topbar({ onOpenMobileNav }: TopbarProps) {
  const { preference, setPreference } = useTheme();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const needle = query.trim().toLowerCase();
    return navItems.filter(
      (item) =>
        item.status === 'available' &&
        (item.label.toLowerCase().includes(needle) ||
          item.description.toLowerCase().includes(needle)),
    );
  }, [query]);

  useEffect(() => {
    function handleKeydown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTyping = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';
      if (event.key === '/' && !isTyping) {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (event.key === 'Escape') {
        setOpen(false);
        inputRef.current?.blur();
      }
    }
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, []);

  function goTo(path: string) {
    navigate(path);
    setQuery('');
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-black/5 bg-white/70 px-4 backdrop-blur-xl dark:border-white/5 dark:bg-surface-dark-raised/70">
      <button
        type="button"
        onClick={onOpenMobileNav}
        className="rounded-lg p-2 text-ink-secondary hover:bg-black/[0.03] dark:text-ink-secondary-dark dark:hover:bg-white/[0.04] md:hidden"
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>

      <div className="relative w-full max-w-md">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary dark:text-ink-secondary-dark"
        />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          placeholder="Search tools, algorithms, capabilities…"
          className="w-full rounded-xl border border-black/5 bg-black/[0.02] py-2 pl-9 pr-16 text-sm outline-none placeholder:text-ink-secondary focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03] dark:placeholder:text-ink-secondary-dark"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-black/10 px-1.5 py-0.5 text-[10px] text-ink-secondary dark:border-white/10 dark:text-ink-secondary-dark">
          /
        </kbd>

        {open && results.length > 0 && (
          <div className="absolute left-0 right-0 top-12 overflow-hidden rounded-xl border border-black/5 bg-white shadow-soft dark:border-white/5 dark:bg-surface-dark-raised">
            {results.map((item) => (
              <button
                key={item.id}
                type="button"
                onMouseDown={() => goTo(item.path)}
                className="flex w-full flex-col items-start gap-0.5 px-4 py-2.5 text-left text-sm hover:bg-brand-blue-soft dark:hover:bg-brand-blue/10"
              >
                <span className="font-medium">{item.label}</span>
                <span className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
                  {item.description}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1 rounded-xl border border-black/5 p-1 dark:border-white/5">
        {THEME_OPTIONS.map(({ value, icon: Icon, label }) => (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={preference === value}
            onClick={() => setPreference(value)}
            className={clsx(
              'rounded-lg p-1.5 transition-colors',
              preference === value
                ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                : 'text-ink-secondary hover:bg-black/[0.03] dark:text-ink-secondary-dark dark:hover:bg-white/[0.04]',
            )}
          >
            <Icon size={15} />
          </button>
        ))}
      </div>
    </header>
  );
}

export function MobileNavClose({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      className="rounded-lg p-2 text-ink-secondary hover:bg-black/[0.03] dark:text-ink-secondary-dark"
      aria-label="Close navigation"
    >
      <X size={20} />
    </button>
  );
}
