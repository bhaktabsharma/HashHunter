import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-black/10 px-6 py-14 text-center dark:border-white/10">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/10 dark:text-brand-blue">
        <Icon size={20} />
      </div>
      <p className="text-sm font-medium">{title}</p>
      <p className="max-w-sm text-sm text-ink-secondary dark:text-ink-secondary-dark">
        {description}
      </p>
    </div>
  );
}
