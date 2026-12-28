import { useState, type ReactNode } from 'react';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { roleDetails, roleNavigation, type UserRole } from '../types/navigation';
import Brand from '../components/Brand';
import { useAuth } from '../contexts/AuthContext';

interface AppShellProps {
  role: UserRole;
  activePath: string;
  children: ReactNode;
}

export default function AppShell({ role, activePath, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const detail = roleDetails[role];
  const currentPage = roleNavigation[role].find((page) => page.path === activePath);
  const notificationPath =
    role === 'admin'
      ? '/admin/announcements'
      : role === 'staff'
        ? '/staff/notifications'
        : '/student/notifications';

  function handleSignOut() {
    signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        id="primary-navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col bg-[#101a31] px-4 py-5 text-white transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-2 pb-8">
          <Brand inverse />
          <button
            aria-label="Close navigation"
            className="grid size-9 place-items-center rounded-lg text-slate-300 hover:bg-white/10 lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="px-2 pb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          Workspace
        </div>
        <nav aria-label={`${detail.label} navigation`} className="flex flex-1 flex-col gap-1">
          {roleNavigation[role].map((page) => {
            const Icon = page.icon;
            return (
              <NavLink
                key={page.path}
                to={page.path}
                onClick={() => setMobileOpen(false)}
                className={`group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${
                  activePath === page.path
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <Icon aria-hidden="true" size={18} strokeWidth={1.9} />
                <span>{page.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-4 border-t border-white/10 pt-4">
          <div className="flex items-center gap-3 px-1">
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-bold uppercase text-white">
              {detail.label.slice(0, 1)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{detail.label}</p>
              <p className="truncate text-[11px] text-slate-400">Account ID {session?.userId}</p>
            </div>
          </div>
          <button
            className="mt-4 inline-flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-300 transition hover:bg-white/[0.07] hover:text-white"
            onClick={handleSignOut}
            type="button"
          >
            <LogOut aria-hidden="true" size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[272px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button
              aria-controls="primary-navigation"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
              onClick={() => setMobileOpen((open) => !open)}
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {currentPage?.label ?? 'Workspace'}
              </p>
              <p className="hidden text-xs text-slate-400 sm:block">{detail.label} workspace</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
              Signed in
            </span>
            <NavLink
              aria-label="Open notifications"
              className="relative grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
              to={notificationPath}
            >
              <Bell aria-hidden="true" size={18} />
            </NavLink>
            <div
              aria-label={`${detail.label} preview`}
              className="grid size-9 place-items-center rounded-full bg-slate-900 text-xs font-bold uppercase text-white"
            >
              {detail.label.slice(0, 1)}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] px-4 py-7 sm:px-7 sm:py-9 lg:px-9 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
