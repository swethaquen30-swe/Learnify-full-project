import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Download, FileText, LoaderCircle, RefreshCw, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import { getRequestErrorMessage } from '../services/authService';
import {
  fetchStudentStudyMaterials,
  type StudentStudyMaterials,
} from '../services/studentMaterialsService';
import { getSafeStudyMaterialDownloadUrl } from '../services/studyMaterialsService';

function uploadedAtLabel(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const [date, time] = value.split(' ');
  if (!date) {
    return value;
  }
  return time ? `${date} · ${time.slice(0, 5)}` : date;
}

export default function StudentMaterialsPage() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<StudentStudyMaterials | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sessionInvalid, setSessionInvalid] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);
    setSessionInvalid(false);
    setData(null);
    setQuery('');
    setSelectedSubject('All');

    if (!session || session.role !== 'student') {
      setLoadError('A signed-in student account is required to load study materials.');
      setLoading(false);
      return () => controller.abort();
    }

    fetchStudentStudyMaterials(session.userId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          const errorMessage = getRequestErrorMessage(
            requestError,
            'Could not load study materials for your class.',
          );
          if (
            errorMessage.toLowerCase().includes('user not found') ||
            errorMessage.toLowerCase().includes('did not return the signed-in student account')
          ) {
            setSessionInvalid(true);
            setLoadError(
              'This saved browser session does not match an existing Student account. Sign out and sign in again.',
            );
          } else {
            setLoadError(errorMessage);
          }
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey, session]);

  function signOutAndReturnToLogin() {
    signOut();
    navigate('/login', { replace: true });
  }

  const subjects = useMemo(() => {
    if (!data) {
      return [];
    }
    return [...new Set(data.materials.map((material) => material.subject?.trim()).filter(
      (subject): subject is string => Boolean(subject),
    ))].sort((first, second) => first.localeCompare(second));
  }, [data]);

  const visibleMaterials = useMemo(() => {
    if (!data) {
      return [];
    }
    const normalizedQuery = query.trim().toLowerCase();
    return data.materials.filter((material) => {
      const subjectMatches =
        selectedSubject === 'All' || material.subject?.toLowerCase() === selectedSubject.toLowerCase();
      const queryMatches =
        !normalizedQuery ||
        `${material.title ?? ''} ${material.subject ?? ''}`.toLowerCase().includes(normalizedQuery);
      return subjectMatches && queryMatches;
    });
  }, [data, query, selectedSubject]);

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm font-semibold text-violet-700">Student workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
          Study materials
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
          Find and open PDF resources shared with your class.
        </p>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="space-y-4 border-b border-slate-100 px-5 py-5 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-700">
                <BookOpen aria-hidden="true" size={19} />
              </span>
              <div>
                <h2 className="font-semibold text-slate-800">Class library</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {data
                    ? `${data.className} · ${visibleMaterials.length} shown`
                    : 'Resources assigned to your class'}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="relative sm:w-64">
                <span className="sr-only">Search study materials</span>
                <Search
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  className="min-h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50"
                  disabled={!data || loading}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search subject or topic…"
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

          {data && subjects.length > 0 && (
            <div aria-label="Filter by subject" className="flex flex-wrap gap-2" role="group">
              {['All', ...subjects].map((subject) => (
                <button
                  aria-pressed={selectedSubject === subject}
                  className={`min-h-9 rounded-full px-3.5 text-xs font-semibold transition ${
                    selectedSubject === subject
                      ? 'bg-violet-700 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                  key={subject}
                  onClick={() => setSelectedSubject(subject)}
                  type="button"
                >
                  {subject}
                </button>
              ))}
            </div>
          )}
        </div>

        {loadError && (
          <div
            className="flex flex-col gap-3 border-b border-rose-100 bg-rose-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            role="alert"
          >
            <p className="text-sm text-rose-700">{loadError}</p>
            {sessionInvalid ? (
              <button
                className="min-h-9 w-fit rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                onClick={signOutAndReturnToLogin}
                type="button"
              >
                Sign out and sign in again
              </button>
            ) : (
              <button
                className="min-h-9 w-fit rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                disabled={loading}
                onClick={() => setReloadKey((value) => value + 1)}
                type="button"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-500" role="status">
            <LoaderCircle aria-hidden="true" className="animate-spin text-violet-700" size={18} />
            Loading your class materials…
          </div>
        ) : loadError ? (
          <EmptyState
            compact
            icon={BookOpen}
            title="Class materials unavailable"
            description="Check your student profile and retry the existing Learnify requests."
          />
        ) : !data ? (
          <EmptyState
            compact
            icon={BookOpen}
            title="Class materials unavailable"
            description="The signed-in Student profile was not loaded."
          />
        ) : data.materials.length === 0 ? (
          <EmptyState
            compact
            icon={BookOpen}
            title="No materials available"
            description={`No materials are currently assigned to ${data.className}. Staff must upload resources with this exact class name.`}
          />
        ) : visibleMaterials.length === 0 ? (
          <EmptyState
            compact
            icon={Search}
            title="No matching materials"
            description="Try another subject or search term."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visibleMaterials.map((material) => {
              const downloadUrl = getSafeStudyMaterialDownloadUrl(material.downloadUrl);
              return (
                <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6" key={material.id}>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600">
                      <FileText aria-hidden="true" size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800">{material.title || 'Untitled material'}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {material.subject || 'Subject not specified'}
                        {uploadedAtLabel(material.uploaded_at)
                          ? ` · Added ${uploadedAtLabel(material.uploaded_at)}`
                          : ''}
                      </p>
                    </div>
                  </div>
                  {downloadUrl ? (
                    <a
                      className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                      href={downloadUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <Download aria-hidden="true" size={14} />
                      Open PDF
                    </a>
                  ) : (
                    <span className="text-xs text-rose-600">Download link unavailable</span>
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
