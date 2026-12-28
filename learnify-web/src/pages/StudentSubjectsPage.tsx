import { useEffect, useMemo, useState } from 'react';
import { BookOpen, LoaderCircle, RefreshCw, Search, UserRound } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import { getRequestErrorMessage } from '../services/authService';
import {
  fetchStudentSubjects,
  type StudentClassSubjects,
  type StudentSubject,
} from '../services/studentSubjectsService';

function subjectProgress(value: StudentSubject['progress']): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const progress = Number(value);
  return Number.isFinite(progress) && progress >= 0 && progress <= 100
    ? Math.round(progress)
    : null;
}

function displayValue(value: string | null | undefined): string {
  return value?.trim() || '';
}

export default function StudentSubjectsPage() {
  const { session } = useAuth();
  const [data, setData] = useState<StudentClassSubjects | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);
    setData(null);
    setQuery('');

    if (!session || session.role !== 'student') {
      setLoadError('A signed-in student account is required to load subjects.');
      setLoading(false);
      return () => controller.abort();
    }

    fetchStudentSubjects(session.userId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(getRequestErrorMessage(requestError, 'Could not load your class subjects.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey, session]);

  const visibleSubjects = useMemo(() => {
    if (!data) {
      return [];
    }
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return data.subjects;
    }
    return data.subjects.filter((subject) =>
      `${subject.subject_name ?? ''} ${subject.teacher_name ?? ''} ${subject.schedule ?? ''}`
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [data, query]);

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm font-semibold text-violet-700">Student workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
          My subjects
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
          View the subjects and teaching details associated with your assigned class.
        </p>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-700">
              <BookOpen aria-hidden="true" size={19} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-800">Assigned class subjects</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {data
                  ? `${data.className} · ${visibleSubjects.length} shown`
                  : 'Subjects from your profile class'}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative sm:w-64">
              <span className="sr-only">Search subjects</span>
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50"
                disabled={!data || loading}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search subjects or teachers…"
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

        {loading ? (
          <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-500" role="status">
            <LoaderCircle aria-hidden="true" className="animate-spin text-violet-700" size={18} />
            Loading your subjects…
          </div>
        ) : loadError ? (
          <EmptyState
            compact
            icon={BookOpen}
            title="Subjects unavailable"
            description="Check that a class is assigned in your profile and retry the Learnify requests."
          />
        ) : !data || data.subjects.length === 0 ? (
          <EmptyState
            compact
            icon={BookOpen}
            title="No subjects found"
            description={`No subjects were returned for ${data?.className ?? 'your class'}.`}
          />
        ) : visibleSubjects.length === 0 ? (
          <EmptyState
            compact
            icon={Search}
            title="No matching subjects"
            description="Try searching for another subject, teacher, or schedule."
          />
        ) : (
          <ul className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
            {visibleSubjects.map((subject, index) => {
              const progress = subjectProgress(subject.progress);
              const subjectName = displayValue(subject.subject_name) || 'Unnamed subject';
              const teacher = displayValue(subject.teacher_name);
              const schedule = displayValue(subject.schedule) || displayValue(subject.created_at);
              return (
                <li
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02]"
                  key={`${subjectName}-${index}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700">
                      <BookOpen aria-hidden="true" size={19} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="break-words font-semibold text-slate-900">{subjectName}</h3>
                      {(teacher || schedule) && (
                        <p className="mt-1.5 text-xs leading-5 text-slate-500">
                          {teacher && (
                            <span className="inline-flex items-center gap-1.5">
                              <UserRound aria-hidden="true" size={13} />
                              {teacher}
                            </span>
                          )}
                          {teacher && schedule ? ' · ' : ''}
                          {schedule}
                        </p>
                      )}
                    </div>
                  </div>
                  {progress !== null && (
                    <div className="mt-5">
                      <div className="mb-2 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-500">Recorded progress</span>
                        <span className="font-semibold text-slate-700">{progress}%</span>
                      </div>
                      <div
                        aria-label={`${subjectName} recorded progress`}
                        aria-valuemax={100}
                        aria-valuemin={0}
                        aria-valuenow={progress}
                        className="h-2 overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                      >
                        <div
                          className="h-full rounded-full bg-violet-600 transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
