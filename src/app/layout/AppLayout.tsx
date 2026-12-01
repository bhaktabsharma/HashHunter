import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ShieldHalf } from 'lucide-react';
import clsx from 'clsx';
import { Sidebar } from '../navigation/Sidebar';
import { Topbar, MobileNavClose } from '../navigation/Topbar';
import { navItems } from '../navigation/nav-items';
import { recordVisit } from '../../storage/workspace';

export function AppLayout({ children }: { children: ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const current = navItems.find((item) => item.path === location.pathname);
    if (current && current.id !== 'dashboard') recordVisit(current.id);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      {/* Mobile navigation drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-20 md:hidden">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative flex h-full w-72 flex-col bg-white shadow-soft dark:bg-surface-dark-raised">
            <div className="flex h-16 items-center justify-between px-4">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-blue-deep text-white">
                  <ShieldHalf size={18} />
                </div>
                <span className="font-semibold">HashHunter</span>
              </div>
              <MobileNavClose onClose={() => setMobileNavOpen(false)} />
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto px-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const disabled = item.status === 'planned';
                return (
                  <NavLink
                    key={item.id}
                    to={disabled ? '#' : item.path}
                    end={item.path === '/'}
                    onClick={(event) => {
                      if (disabled) event.preventDefault();
                      else setMobileNavOpen(false);
                    }}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
                        disabled
                          ? 'text-ink-secondary/50'
                          : isActive
                            ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15'
                            : 'text-ink-secondary hover:bg-black/[0.03] dark:text-ink-secondary-dark',
                      )
                    }
                  >
                    <Icon size={18} />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col">
        <Topbar onOpenMobileNav={() => setMobileNavOpen(true)} />
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
