import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  ClipboardCheck,
  LoaderCircle,
  MessageCircle,
  RefreshCw,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import { useAuth } from '../contexts/AuthContext';
import { getRequestErrorMessage } from '../services/authService';
import {
  fetchStaffDashboardData,
  type StaffDashboardData,
} from '../services/staffDashboardService';

function displayValue(value: string | null | undefined): string {
  return value?.trim() || 'Not provided';
}

export default function StaffOverviewPage() {
  const { session } = useAuth();
  const [data, setData] = useState<StaffDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setLoadError(null);
    setLoading(true);

    if (!session || session.role !== 'staff') {
      setLoadError('A signed-in staff account is required to load the overview.');
      setLoading(false);
      return () => controller.abort();
    }

    fetchStaffDashboardData(session.userId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(getRequestErrorMessage(requestError, 'Could not load the staff overview.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey, session]);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Staff workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
            {data?.profile?.full_name?.trim() || 'Staff overview'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            {data?.profile
              ? `${displayValue(data.profile.subject)} · Your existing Learnify staff account`
              : 'Your school-day summary from existing Learnify services.'}
          </p>
        </div>
        <button
          className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
          disabled={loading}
          onClick={() => setReloadKey((value) => value + 1)}
          type="button"
        >
          {loading ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" size={15} />
          ) : (
            <RefreshCw aria-hidden="true" size={14} />
          )}
          Refresh
        </button>
      </section>

      {loadError && (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between" role="alert">
          <p className="text-sm text-rose-700">{loadError}</p>
          <button
            className="min-h-9 w-fit rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            disabled={loading}
            onClick={() => setReloadKey((value) => value + 1)}
            type="button"
          >
            Retry
          </button>
        </div>
      )}

      {data && data.errors.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
          Some overview data could not be loaded: {data.errors.join(' ')}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-40 items-center justify-center gap-2 text-sm text-slate-500" role="status">
          <LoaderCircle aria-hidden="true" className="animate-spin text-emerald-700" size={18} />
          Loading your staff data…
        </div>
      ) : (
        <>
          {data?.studentCount !== null && data?.studentCount !== undefined && (
            <section aria-label="Staff dashboard summary" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
              <StatCard
                helper="From the existing Learnify student count endpoint"
                icon={Users}
                label="Students"
                tone="blue"
                value={String(data.studentCount)}
              />
            </section>
          )}

          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <Link
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
              to="/staff/attendance"
            >
              <ClipboardCheck aria-hidden="true" className="text-emerald-700" size={20} />
              <h2 className="mt-4 font-semibold text-slate-900">Attendance</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">Review class rosters and saved attendance.</p>
            </Link>
            <Link
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
              to="/staff/materials"
            >
              <BookOpen aria-hidden="true" className="text-emerald-700" size={20} />
              <h2 className="mt-4 font-semibold text-slate-900">Study materials</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">Load class resources from the existing PHP API.</p>
            </Link>
            <Link
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
              to="/staff/notifications"
            >
              <Bell aria-hidden="true" className="text-emerald-700" size={20} />
              <h2 className="mt-4 font-semibold text-slate-900">Notifications</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">See staff and school-wide updates.</p>
            </Link>
            <Link
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
              to="/staff/messages"
            >
              <MessageCircle aria-hidden="true" className="text-emerald-700" size={20} />
              <h2 className="mt-4 font-semibold text-slate-900">Messages</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">Two-way chat is paused pending API safety verification.</p>
            </Link>
          </section>
        </>
      )}
    </div>
  );
}
