import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import clsx from 'clsx';
import type { NavItem } from '../../app/navigation/nav-items';

interface ToolCardProps {
  item: NavItem;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
}

export function ToolCard({ item, isFavorite, onToggleFavorite }: ToolCardProps) {
  const Icon = item.icon;
  const planned = item.status === 'planned';

  const content = (
    <div
      className={clsx(
        'group relative flex h-full flex-col gap-4 rounded-2xl border border-black/5 bg-white/70 p-5 shadow-soft backdrop-blur-xl transition-transform dark:border-white/5 dark:bg-surface-dark-raised/70',
        planned ? 'opacity-70' : 'hover:-translate-y-0.5',
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/10 dark:text-brand-blue">
          <Icon size={18} />
        </div>
        <div className="flex items-center gap-1.5">
          {!planned && onToggleFavorite && (
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                onToggleFavorite(item.id);
              }}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              className="rounded-lg p-1 text-ink-secondary hover:bg-black/[0.04] dark:text-ink-secondary-dark dark:hover:bg-white/[0.06]"
            >
              <Star size={15} className={isFavorite ? 'fill-brand-yellow text-brand-yellow' : ''} />
            </button>
          )}
          {planned ? (
            <span className="rounded-full bg-brand-yellow-soft px-2 py-0.5 text-[11px] font-semibold text-ink-secondary dark:bg-brand-yellow/10">
              Planned
            </span>
          ) : (
            <ArrowUpRight
              size={16}
              className="text-ink-secondary opacity-0 transition-opacity group-hover:opacity-100 dark:text-ink-secondary-dark"
            />
          )}
        </div>
      </div>
      <div>
        <h3 className="font-semibold">{item.label}</h3>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          {item.description}
        </p>
      </div>
    </div>
  );

  if (planned) {
    return <div aria-disabled>{content}</div>;
  }

  return (
    <Link to={item.path} className="block h-full">
      {content}
    </Link>
  );
}
