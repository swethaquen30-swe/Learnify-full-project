import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  icon: LucideIcon;
  tone: string;
  value?: string;
  helper?: string;
}

export default function StatCard({ label, icon: Icon, tone, value, helper }: StatCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`stat-icon stat-icon-${tone}`}>
          <Icon aria-hidden="true" size={19} strokeWidth={1.9} />
        </span>
      </div>
      <p className="mt-5 text-3xl font-semibold tracking-tight text-slate-800">
        {value ?? '—'}
      </p>
      <p className="mt-1 text-xs text-slate-400">{helper ?? 'Live data connects in a later stage'}</p>
    </article>
  );
}
