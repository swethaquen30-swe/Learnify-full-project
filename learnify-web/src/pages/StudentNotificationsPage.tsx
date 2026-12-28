import { useEffect, useMemo, useState } from 'react';
import { Bell, CalendarClock, LoaderCircle, Megaphone, RefreshCw, Search } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import { getRequestErrorMessage } from '../services/authService';
import {
  fetchStudentNotifications,
  type StudentNotification,
} from '../services/studentNotificationsService';
import type { NotificationFeed } from '../services/notificationsService';

export default function StudentNotificationsPage() {
  const { session } = useAuth();
  const [feed, setFeed] = useState<NotificationFeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);
    setFeed(null);

    if (!session || session.role !== 'student') {
      setLoadError('A signed-in student account is required to load notifications.');
      setLoading(false);
      return () => controller.abort();
    }

    fetchStudentNotifications(session.userId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setFeed(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(
            getRequestErrorMessage(requestError, 'Could not load student notifications.'),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey, session]);

  const notifications: StudentNotification[] | null = feed?.notifications ?? null;
  const visibleNotifications = useMemo(() => {
    if (!notifications) {
      return [];
    }
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return notifications;
    }
    return notifications.filter((notification) =>
      `${notification.title ?? ''} ${notification.message ?? ''}`
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [notifications, query]);

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm font-semibold text-violet-700">Student workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
          Notifications
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
          School updates shared with your class and the student community.
        </p>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-700">
              <Bell aria-hidden="true" size={19} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-800">School updates</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {notifications
                  ? `${visibleNotifications.length} notification${visibleNotifications.length === 1 ? '' : 's'}`
                  : 'Updates for your class'}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative sm:w-64">
              <span className="sr-only">Search notifications</span>
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50"
                disabled={!notifications || loading}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search title or message…"
                value={query}
              />
            </label>
            <button
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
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
          </div>
        </div>

        {loadError && (
          <div
            className="flex flex-col gap-3 border-b border-rose-100 bg-rose-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            role="alert"
          >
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

        {feed && feed.sourceWarnings.length > 0 && (
          <div
            className="border-b border-amber-200 bg-amber-50 px-5 py-3 text-xs leading-5 text-amber-900 sm:px-6"
            role="status"
          >
            Some update sources could not be loaded: {feed.sourceWarnings.join(' ')}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-500" role="status">
            <LoaderCircle aria-hidden="true" className="animate-spin text-violet-700" size={18} />
            Loading notifications…
          </div>
        ) : loadError ? (
          <EmptyState
            compact
            icon={Bell}
            title="Notifications unavailable"
            description="Retry the existing Learnify request to load student updates."
          />
        ) : !notifications || notifications.length === 0 ? (
          <EmptyState
            compact
            icon={Bell}
            title="No notifications yet"
            description="School updates for your class will appear here when available."
          />
        ) : visibleNotifications.length === 0 ? (
          <EmptyState
            compact
            icon={Search}
            title="No matching notifications"
            description="Try searching for a different title or phrase."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visibleNotifications.map((notification) => (
              <li className="px-5 py-5 sm:px-6" key={notification.id}>
                <article className="flex items-start gap-3.5">
                  <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Megaphone aria-hidden="true" size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between">
                      <h3 className="font-semibold text-slate-900">
                        {notification.title || 'Untitled announcement'}
                      </h3>
                      {notification.created_at && (
                        <time className="inline-flex shrink-0 items-center gap-1.5 text-xs text-slate-400">
                          <CalendarClock aria-hidden="true" size={14} />
                          {notification.created_at}
                        </time>
                      )}
                    </div>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                      {notification.message || 'No message provided.'}
                    </p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
