import { useEffect, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  CalendarDays,
  ClipboardCheck,
  Megaphone,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import StatCard from '../components/StatCard';
import { fetchAdminHome, type AdminHomeData } from '../services/adminDashboardService';
import { getRequestErrorMessage } from '../services/authService';

function formatCount(value: number): string {
  return new Intl.NumberFormat().format(value);
}

function formatPercent(value: number): string {
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
}

function LoadingDashboard() {
  return (
    <div aria-label="Loading administrator overview" className="space-y-8" role="status">
      <div className="space-y-3">
        <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
        <div className="h-9 w-72 max-w-full animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-slate-200" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white" key={index} />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" key={index} />
        ))}
      </div>
      <span className="sr-only">Loading administrator overview…</span>
    </div>
  );
}

function DashboardPanel({
  title,
  path,
  linkLabel,
  children,
}: {
  title: string;
  path: string;
  linkLabel: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <h2 className="font-semibold text-slate-800">{title}</h2>
        <Link
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          to={path}
        >
          {linkLabel}
          <ArrowRight aria-hidden="true" size={14} />
        </Link>
      </div>
      {children}
    </section>
  );
}

function RecentUsers({ data }: { data: AdminHomeData }) {
  if (data.users.length === 0) {
    return (
      <EmptyState
        compact
        icon={Users}
        title="No users found"
        description="The users endpoint returned no accounts."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[520px] w-full text-left text-sm">
        <thead className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
          <tr>
            <th className="px-5 py-3 font-semibold sm:px-6">Name</th>
            <th className="px-3 py-3 font-semibold">Role</th>
            <th className="px-5 py-3 font-semibold sm:px-6">Class / subject</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.users.slice(0, 5).map((user) => {
            const role = user.role?.toLowerCase();
            const badgeClass =
              role === 'student'
                ? 'role-badge role-badge-student'
                : role === 'staff' || role === 'teacher'
                  ? 'role-badge role-badge-staff'
                  : 'role-badge role-badge-other';
            const affiliation = user.class_name || user.subject || '—';
            return (
              <tr className="text-slate-600" key={user.id}>
                <td className="px-5 py-3.5 font-medium text-slate-800 sm:px-6">
                  {user.full_name || '—'}
                </td>
                <td className="px-3 py-3.5">
                  <span className={badgeClass}>{user.role || '—'}</span>
                </td>
                <td className="px-5 py-3.5 sm:px-6">{affiliation}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function RecentAnnouncements({ data }: { data: AdminHomeData }) {
  if (data.announcements.length === 0) {
    return (
      <EmptyState
        compact
        icon={Megaphone}
        title="No announcements yet"
        description="There are no announcements to show."
      />
    );
  }

  return (
    <div className="divide-y divide-slate-100 px-5 sm:px-6">
      {data.announcements.slice(0, 4).map((announcement) => (
        <article className="flex items-start gap-3 py-4" key={announcement.id}>
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
            <Megaphone aria-hidden="true" size={15} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-medium text-slate-800">
              {announcement.title || 'Untitled announcement'}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {announcement.send_to || 'Audience not specified'}
              {announcement.created_at ? ` · ${announcement.created_at}` : ''}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

function UpcomingEvents({ data }: { data: AdminHomeData }) {
  if (data.upcomingEvents.length === 0) {
    return (
      <EmptyState
        compact
        icon={CalendarDays}
        title="No upcoming events"
        description="There are no future events or holidays to show."
      />
    );
  }

  return (
    <div className="divide-y divide-slate-100 px-5 sm:px-6">
      {data.upcomingEvents.slice(0, 4).map((event) => (
        <article className="flex items-start gap-3 py-4" key={event.id}>
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-700">
            <CalendarDays aria-hidden="true" size={15} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-medium text-slate-800">
              {event.title || 'Untitled event'}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {[event.event_date, event.type].filter(Boolean).join(' · ') || 'Date not provided'}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function AdminHomePage() {
  const [data, setData] = useState<AdminHomeData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchAdminHome(controller.signal)
      .then(setData)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(getRequestErrorMessage(requestError, 'Could not load the administrator overview.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [retry]);

  if (loading) {
    return <LoadingDashboard />;
  }

  if (error || !data) {
    return (
      <section className="rounded-2xl border border-rose-200 bg-white p-6 sm:p-8" role="alert">
        <div className="flex items-start gap-3">
          <ClipboardCheck aria-hidden="true" className="mt-0.5 shrink-0 text-rose-600" size={20} />
          <div>
            <h1 className="font-semibold text-slate-900">Administrator overview unavailable</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {error || 'The Learnify API returned no dashboard data.'}
            </p>
            <button
              className="mt-5 min-h-10 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-indigo-950"
              onClick={() => setRetry((value) => value + 1)}
              type="button"
            >
              Try again
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-indigo-600">Administrator workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
            School overview
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Current totals and recent updates from your Learnify school.
          </p>
        </div>
        <span className="w-fit rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
          Connected to Learnify
        </span>
      </section>

      <section aria-label="School summary" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          helper="Accounts with the Student role"
          icon={Users}
          label="Total students"
          tone="blue"
          value={formatCount(data.students)}
        />
        <StatCard
          helper="Staff and teacher accounts"
          icon={Users}
          label="Staff members"
          tone="green"
          value={formatCount(data.staff)}
        />
        <StatCard
          helper="Events and holidays"
          icon={CalendarDays}
          label="Events & holidays"
          tone="amber"
          value={formatCount(data.events)}
        />
        <StatCard
          helper="Present records as a share of attendance"
          icon={ClipboardCheck}
          label="Overall attendance"
          tone="violet"
          value={formatPercent(data.attendancePercent)}
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <DashboardPanel linkLabel="Manage users" path="/admin/users" title="Recent users">
          <RecentUsers data={data} />
        </DashboardPanel>
        <DashboardPanel linkLabel="Announcements" path="/admin/announcements" title="Recent announcements">
          <RecentAnnouncements data={data} />
        </DashboardPanel>
        <DashboardPanel linkLabel="Events & holidays" path="/admin/events" title="Upcoming events">
          <UpcomingEvents data={data} />
        </DashboardPanel>
      </section>
    </div>
  );
}
