import {
  ArrowRight,
  BookOpenCheck,
  ClipboardCheck,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Brand from '../components/Brand';
import { roleDetails, type UserRole } from '../types/navigation';

const roleCards: {
  role: UserRole;
  icon: LucideIcon;
  features: string;
}[] = [
  {
    role: 'admin',
    icon: ShieldCheck,
    features: 'Users, announcements, events, fees',
  },
  {
    role: 'staff',
    icon: ClipboardCheck,
    features: 'Attendance, learning materials, messages',
  },
  {
    role: 'student',
    icon: BookOpenCheck,
    features: 'Subjects, study resources, quizzes, updates',
  },
];

export default function RolePreviewPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#101a31] px-5 py-8 text-white sm:px-8 sm:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -right-36 -top-44 size-[520px] rounded-full border border-white/[0.07] shadow-[0_0_0_70px_rgba(255,255,255,0.02),0_0_0_150px_rgba(255,255,255,0.015)]" />
      <div className="relative mx-auto max-w-6xl">
        <header className="flex items-center justify-between">
          <Brand inverse />
          <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-300">
            Stage 3 · UI preview
          </span>
        </header>

        <section className="max-w-3xl pb-12 pt-16 sm:pb-16 sm:pt-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/15 bg-sky-200/[0.08] px-3 py-1.5 text-xs font-semibold text-sky-200">
            <Sparkles aria-hidden="true" size={14} />
            One workspace for your school
          </div>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
            Learning works better
            <span className="block text-sky-300">when everyone connects.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            Explore the Learnify workspace layouts for each role. These previews
            contain no sample accounts or records; live information will come
            from your existing backend in later stages.
          </p>
        </section>

        <section aria-label="Role layout previews" className="grid gap-4 md:grid-cols-3">
          {roleCards.map(({ role, icon: Icon, features }) => {
            const detail = roleDetails[role];
            return (
              <Link
                key={role}
                className="group flex min-h-[245px] flex-col rounded-3xl border border-white/10 bg-white/[0.06] p-6 transition duration-200 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.09] focus-visible:outline-white"
                to={`/${role}/overview`}
              >
                <div className="flex items-center justify-between">
                  <span className={`grid size-12 place-items-center rounded-2xl bg-gradient-to-br ${detail.accent} text-white shadow-lg shadow-black/15`}>
                    <Icon aria-hidden="true" size={23} strokeWidth={1.8} />
                  </span>
                  <span className="grid size-9 place-items-center rounded-full border border-white/10 text-slate-300 transition group-hover:border-white/25 group-hover:text-white">
                    <ArrowRight aria-hidden="true" size={17} />
                  </span>
                </div>
                <h2 className="mt-6 text-xl font-semibold">{detail.label}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">{detail.description}</p>
                <p className="mt-auto pt-5 text-xs font-medium text-slate-400">{features}</p>
              </Link>
            );
          })}
        </section>

        <footer className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>Learnify · School management and learning</span>
          <span>Preview routes are not authentication-protected yet.</span>
        </footer>
      </div>
    </main>
  );
}
