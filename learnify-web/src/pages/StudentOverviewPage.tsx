import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  BrainCircuit,
  ClipboardCheck,
  LoaderCircle,
  MessageCircle,
  Megaphone,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import StatCard from '../components/StatCard';
import { useAuth } from '../contexts/AuthContext';
import { getRequestErrorMessage } from '../services/authService';
import {
  fetchStudentDashboardData,
  type StudentDashboardData,
} from '../services/studentDashboardService';

export default function StudentOverviewPage() {
  const { session } = useAuth();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setLoadError(null);
    setLoading(true);

    if (!session || session.role !== 'student') {
      setLoadError('A signed-in student account is required to load the overview.');
      setLoading(false);
      return () => controller.abort();
    }

    fetchStudentDashboardData(session.userId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(getRequestErrorMessage(requestError, 'Could not load the student overview.'));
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
          <p className="text-sm font-semibold text-violet-700">Student workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
            {data?.profile?.full_name?.trim() || 'Learning overview'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            {data?.profile?.class_name?.trim()
              ? `Class ${data.profile.class_name.trim()} · Your Learnify learning space`
              : 'Your learning information from existing Learnify services.'}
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
          <LoaderCircle aria-hidden="true" className="animate-spin text-violet-700" size={18} />
          Loading your student data…
        </div>
      ) : (
        <>
          {data?.attendance ? (
            <section aria-label="Student dashboard summary" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
              <StatCard
                helper={`${data.attendance.present} present · ${data.attendance.absent} absent · ${data.attendance.total} recorded`}
                icon={ClipboardCheck}
                label="Attendance"
                tone="blue"
                value={`${data.attendance.percent}%`}
              />
            </section>
          ) : (
            <EmptyState
              compact
              icon={ClipboardCheck}
              title="Attendance summary unavailable"
              description="The existing student attendance endpoint did not return a usable summary."
            />
          )}

          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <Link
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md"
              to="/student/subjects"
            >
              <BookOpen aria-hidden="true" className="text-violet-700" size={20} />
              <h2 className="mt-4 font-semibold text-slate-900">My Classes</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">Open your assigned class and subject information.</p>
            </Link>
            <Link
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md"
              to="/student/materials"
            >
              <BookOpen aria-hidden="true" className="text-violet-700" size={20} />
              <h2 className="mt-4 font-semibold text-slate-900">Study materials</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">Load resources shared for your class.</p>
            </Link>
            <Link
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md"
              to="/student/quiz"
            >
              <BrainCircuit aria-hidden="true" className="text-violet-700" size={20} />
              <h2 className="mt-4 font-semibold text-slate-900">AI Quiz</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">Choose a subject and difficulty to practice.</p>
            </Link>
            <Link
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md"
              to="/student/notifications"
            >
              <Bell aria-hidden="true" className="text-violet-700" size={20} />
              <h2 className="mt-4 font-semibold text-slate-900">Notifications</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">Review updates from existing Learnify endpoints.</p>
            </Link>
            <Link
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md"
              to="/student/announcements"
            >
              <Megaphone aria-hidden="true" className="text-violet-700" size={20} />
              <h2 className="mt-4 font-semibold text-slate-900">Announcements</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">See school announcements for students.</p>
            </Link>
            <Link
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md"
              to="/student/community"
            >
              <MessageCircle aria-hidden="true" className="text-violet-700" size={20} />
              <h2 className="mt-4 font-semibold text-slate-900">Community</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">Chat is paused pending existing API safety verification.</p>
            </Link>
          </section>
        </>
      )}
    </div>
  );
}
