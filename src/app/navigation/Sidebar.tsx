import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight, ShieldHalf } from 'lucide-react';
import clsx from 'clsx';
import { navItems } from './nav-items';

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={clsx(
        'hidden shrink-0 flex-col border-r border-black/5 bg-white/60 backdrop-blur-xl transition-[width] duration-200 dark:border-white/5 dark:bg-surface-dark-raised/60 md:flex',
        collapsed ? 'w-[76px]' : 'w-64',
      )}
    >
      <div className="flex h-16 items-center gap-2 px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-blue-deep text-white shadow-soft">
          <ShieldHalf size={18} />
        </div>
        {!collapsed && (
          <span className="truncate text-base font-semibold tracking-tight">HashHunter</span>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const disabled = item.status === 'planned';
          return (
            <NavLink
              key={item.id}
              to={disabled ? '#' : item.path}
              end={item.path === '/'}
              aria-disabled={disabled}
              onClick={(event) => disabled && event.preventDefault()}
              title={disabled ? `${item.label} — coming in a later phase` : item.label}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  disabled
                    ? 'cursor-not-allowed text-ink-secondary/50 dark:text-ink-secondary-dark/50'
                    : isActive
                      ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                      : 'text-ink-secondary hover:bg-black/[0.03] hover:text-ink-primary dark:text-ink-secondary-dark dark:hover:bg-white/[0.04] dark:hover:text-ink-primary-dark',
                )
              }
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && (
                <span className="truncate">
                  {item.label}
                  {disabled && (
                    <span className="ml-2 rounded-full bg-brand-yellow-soft px-1.5 py-0.5 text-[10px] font-semibold text-ink-secondary dark:bg-brand-yellow/10">
                      soon
                    </span>
                  )}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={() => setCollapsed((value) => !value)}
        className="m-3 flex items-center justify-center gap-2 rounded-xl border border-black/5 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-black/[0.03] dark:border-white/5 dark:text-ink-secondary-dark dark:hover:bg-white/[0.04]"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
        {!collapsed && 'Collapse'}
      </button>
    </aside>
  );
}
