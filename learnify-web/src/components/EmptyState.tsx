import { ArrowRight, type LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  compact?: boolean;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  compact = false,
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center text-center ${compact ? 'py-8' : 'px-5 py-12'}`}>
      <span className="grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
        <Icon aria-hidden="true" size={21} strokeWidth={1.8} />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-slate-800">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-slate-500">{description}</p>
      {!compact && (
        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600">
          Existing Learnify API integration comes next
          <ArrowRight aria-hidden="true" size={14} />
        </span>
      )}
    </div>
  );
}
