import type { LucideIcon } from 'lucide-react';

interface ProfileDetailProps {
  icon: LucideIcon;
  label: string;
  value: string;
}

export default function ProfileDetail({ icon: Icon, label, value }: ProfileDetailProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-slate-500 shadow-sm">
        <Icon aria-hidden="true" size={16} />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-slate-800">{value}</p>
      </div>
    </div>
  );
}
