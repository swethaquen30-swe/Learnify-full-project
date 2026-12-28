import type { ReactNode } from 'react';
import { LockKeyhole } from 'lucide-react';
import Brand from './Brand';

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

export default function AuthLayout({
  eyebrow,
  title,
  description,
  children,
}: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-[#101a31] lg:p-5">
      <div className="mx-auto grid min-h-screen max-w-[1500px] overflow-hidden bg-white lg:min-h-[calc(100vh-2.5rem)] lg:grid-cols-[1.05fr_0.95fr] lg:rounded-[30px]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#101a31] px-12 py-10 text-white lg:flex xl:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-36 -top-40 size-[520px] rounded-full border border-white/[0.07] shadow-[0_0_0_70px_rgba(255,255,255,0.02),0_0_0_150px_rgba(255,255,255,0.015)]"
          />
          <Brand inverse />
          <div className="relative max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-200/15 bg-sky-200/[0.08] px-3 py-1.5 text-xs font-semibold text-sky-200">
              <LockKeyhole aria-hidden="true" size={14} />
              A connected school workspace
            </div>
            <h2 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              Every role.
              <span className="block text-sky-300">One Learnify.</span>
            </h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
              Sign in with the account you already use in the Learnify application.
            </p>
          </div>
          <p className="relative text-xs text-slate-500">
            Learnify · School management and learning
          </p>
        </section>

        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:min-h-0 lg:px-12 xl:px-16">
          <div className="w-full max-w-[440px]">
            <div className="mb-10 lg:hidden">
              <Brand />
            </div>
            <p className="text-sm font-semibold text-indigo-600">{eyebrow}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
            <div className="mt-8">{children}</div>
            <p className="mt-8 text-center text-xs leading-5 text-slate-400">
              Learnify connects to your existing school services.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
