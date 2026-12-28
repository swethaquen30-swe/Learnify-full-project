import { useEffect, useMemo, useState } from 'react';
import { BookOpen, LoaderCircle, RefreshCw, Search, UserRound } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import { getRequestErrorMessage } from '../services/authService';
import { fetchStudentProfile, type StudentProfile } from '../services/studentProfileService';
import {
  fetchSubjectsForClass,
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

export default function StudentClassesPage() {
  const { session } = useAuth();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [subjects, setSubjects] = useState<StudentSubject[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [subjectsError, setSubjectsError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setProfile(null);
    setSubjects(null);
    setProfileError(null);
    setSubjectsError(null);
    setQuery('');

    if (!session || session.role !== 'student') {
      setProfileError('A signed-in student account is required to load class information.');
      setLoading(false);
      return () => controller.abort();
    }

    const studentId = session.userId;
    async function loadClassInformation() {
      try {
        const studentProfile = await fetchStudentProfile(studentId, controller.signal);
        if (controller.signal.aborted) {
          return;
        }
        setProfile(studentProfile);

        const className = studentProfile.class_name?.trim();
        if (!className) {
          setSubjectsError('No class is assigned in your student profile.');
          return;
        }

        try {
          const classSubjects = await fetchSubjectsForClass(className, controller.signal);
          if (!controller.signal.aborted) {
            setSubjects(classSubjects);
          }
        } catch (requestError: unknown) {
          if (!controller.signal.aborted) {
            setSubjectsError(
              getRequestErrorMessage(requestError, 'Could not load subjects for your class.'),
            );
          }
        }
      } catch (requestError: unknown) {
        if (!controller.signal.aborted) {
          setProfileError(
            getRequestErrorMessage(requestError, 'Could not load your class profile.'),
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadClassInformation();
    return () => controller.abort();
  }, [reloadKey, session]);

  const className = profile?.class_name?.trim() || '';
  const visibleSubjects = useMemo(() => {
    if (!subjects) {
      return [];
    }
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return subjects;
    }
    return subjects.filter((subject) =>
      `${subject.subject_name ?? ''} ${subject.teacher_name ?? ''} ${subject.schedule ?? ''}`
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [query, subjects]);

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-violet-700">Student workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
            My Classes
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            View the class assignment and subjects returned by your existing Learnify profile APIs.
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

      {profileError && (
        <div
          className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <p className="text-sm text-rose-700">{profileError}</p>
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
        <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500" role="status">
          <LoaderCircle aria-hidden="true" className="animate-spin text-violet-700" size={18} />
          Loading your class profile…
        </div>
      ) : profile ? (
        <>
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700">
                <BookOpen aria-hidden="true" size={19} />
              </span>
              <div>
                <h2 className="font-semibold text-slate-900">Assigned class</h2>
                <p className="mt-1 text-sm text-slate-700">
                  {className || 'No class is assigned in the profile response.'}
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Teacher, section, and class roster details are not available from the safe profile
                  response. The separate class-mapping lookup is paused until its database safety is
                  confirmed.
                </p>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
            <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-700">
                  <UserRound aria-hidden="true" size={19} />
                </span>
                <div>
                  <h2 className="font-semibold text-slate-800">My subjects</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {subjects
                      ? `${className || 'Assigned class'} · ${visibleSubjects.length} shown`
                      : 'From the existing subject list API'}
                  </p>
                </div>
              </div>
              <label className="relative sm:w-64">
                <span className="sr-only">Search subjects</span>
                <Search
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  className="min-h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50"
                  disabled={!subjects || loading}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search subjects or teachers…"
                  value={query}
                />
              </label>
            </div>

            {subjectsError && (
              <div className="border-b border-rose-100 bg-rose-50/80 px-5 py-3 text-sm text-rose-700 sm:px-6" role="alert">
                {subjectsError}
              </div>
            )}

            {subjectsError ? (
              <EmptyState
                compact
                icon={BookOpen}
                title="Subjects unavailable"
                description="The class name is shown from your profile; subject details could not be loaded."
              />
            ) : !subjects ? (
              <EmptyState
                compact
                icon={BookOpen}
                title="Subjects not loaded"
                description="No subject data was returned for the assigned class."
              />
            ) : subjects.length === 0 ? (
              <EmptyState
                compact
                icon={BookOpen}
                title="No subjects found"
                description={`The existing API returned no subjects for ${className || 'your class'}.`}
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
                              {teacher}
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
        </>
      ) : null}
    </div>
  );
}
