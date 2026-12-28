import { ArrowUpRight } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { roleDetails, type NavigationPage, type UserRole } from '../types/navigation';

interface ModulePageProps {
  role: UserRole;
  page: NavigationPage;
}

export default function ModulePage({ role, page }: ModulePageProps) {
  const Icon = page.icon;
  const roleLabel = roleDetails[role].label;

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-indigo-600">{roleLabel} workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{page.label}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">{page.description}</p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
          <span className="size-1.5 rounded-full bg-amber-500" />
          UI preview
        </span>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <Icon aria-hidden="true" size={19} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-800">{page.label}</h2>
              <p className="mt-0.5 text-xs text-slate-500">Connected to Learnify in a later stage</p>
            </div>
          </div>
          <span className="hidden items-center gap-1 text-xs font-medium text-slate-400 sm:inline-flex">
            Existing data only
            <ArrowUpRight aria-hidden="true" size={14} />
          </span>
        </div>

        <EmptyState
          icon={Icon}
          title={`${page.label} will appear here`}
          description="This UI is ready for the existing Learnify API. No placeholder records are shown."
        />
      </section>
    </div>
  );
}
