import { useEffect, useState } from 'react';
import {
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  LoaderCircle,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import { getRequestErrorMessage } from '../services/authService';
import {
  fetchLatestStudentQuizAttempt,
  fetchStudentQuizCatalog,
  type StudentQuizAttempt,
  type StudentQuizCatalog,
} from '../services/studentAiQuizService';
import StudentQuizPlayer from './StudentQuizPlayer';

function formatAttemptDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export default function StudentAiQuizPage() {
  const { session } = useAuth();
  const [catalog, setCatalog] = useState<StudentQuizCatalog | null>(null);
  const [latestAttempt, setLatestAttempt] = useState<StudentQuizAttempt | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [attemptLoading, setAttemptLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [attemptError, setAttemptError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setCatalog(null);
    setLatestAttempt(null);
    setCatalogError(null);
    setAttemptError(null);
    setCatalogLoading(true);
    setAttemptLoading(true);

    if (!session || session.role !== 'student') {
      setCatalogError('A signed-in student account is required to load quiz information.');
      setAttemptError('A signed-in student account is required to load quiz information.');
      setCatalogLoading(false);
      setAttemptLoading(false);
      return () => controller.abort();
    }

    fetchStudentQuizCatalog(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setCatalog(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setCatalogError(
            getRequestErrorMessage(requestError, 'Could not load the AI quiz subject catalog.'),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCatalogLoading(false);
        }
      });

    fetchLatestStudentQuizAttempt(session.userId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setLatestAttempt(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setAttemptError(
            getRequestErrorMessage(requestError, 'Could not load your latest quiz result.'),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setAttemptLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey, session]);

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-violet-700">Student workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
            AI Quiz
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Browse quiz subjects and review your latest saved result.
          </p>
        </div>
        <button
          className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
          disabled={catalogLoading || attemptLoading}
          onClick={() => setReloadKey((value) => value + 1)}
          type="button"
        >
          {catalogLoading || attemptLoading ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" size={15} />
          ) : (
            <RefreshCw aria-hidden="true" size={14} />
          )}
          Refresh
        </button>
      </section>

      <section
        className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-4 sm:px-5"
        role="note"
      >
        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-white text-amber-700">
          <Sparkles aria-hidden="true" size={17} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-amber-950">Existing quiz service</h2>
          <p className="mt-1 text-sm leading-6 text-amber-900/80">
            Starting and submitting use the existing PHP and Django APIs and save quiz records.
            Those requests run only after a Student chooses the corresponding action; they are not
            used during read-only verification.
          </p>
        </div>
      </section>

      <StudentQuizPlayer
        catalog={catalog}
        catalogError={catalogError}
        onSubmitted={() => setReloadKey((value) => value + 1)}
        studentId={session?.role === 'student' ? session.userId : null}
      />

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-700">
              <BrainCircuit aria-hidden="true" size={19} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-800">Quiz subjects</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {catalog ? `${catalog.subjects.length} subject${catalog.subjects.length === 1 ? '' : 's'}` : 'From the existing quiz service'}
                {catalog && ` · ${catalog.aiReady ? 'AI evaluator configured' : 'deterministic grading fallback'}`}
              </p>
            </div>
          </div>

          {catalogError && (
            <div
              className="flex flex-col gap-3 border-b border-rose-100 bg-rose-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              role="alert"
            >
              <p className="text-sm text-rose-700">{catalogError}</p>
              <button
                className="min-h-9 w-fit rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                disabled={catalogLoading}
                onClick={() => setReloadKey((value) => value + 1)}
                type="button"
              >
                Retry
              </button>
            </div>
          )}

          {catalogLoading ? (
            <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500" role="status">
              <LoaderCircle aria-hidden="true" className="animate-spin text-violet-700" size={18} />
              Loading quiz subjects…
            </div>
          ) : catalogError ? (
            <EmptyState
              compact
              icon={BrainCircuit}
              title="Subjects unavailable"
              description="Retry the existing quiz-subject request when the PHP and Python services are available."
            />
          ) : !catalog || catalog.subjects.length === 0 ? (
            <EmptyState
              compact
              icon={BrainCircuit}
              title="No quiz subjects found"
              description="The existing quiz service returned no subjects."
            />
          ) : (
            <>
              <ul className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
                {catalog.subjects.map((subject) => (
                  <li
                    className="flex min-h-16 items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3"
                    key={subject}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-violet-50 text-violet-700">
                      <CheckCircle2 aria-hidden="true" size={17} />
                    </span>
                    <span className="break-words text-sm font-semibold text-slate-800">{subject}</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-slate-100 px-5 py-4 text-xs leading-5 text-slate-500 sm:px-6">
                The Android quiz flow offers Easy, Medium, and Hard. The subject-list API does not
                include per-subject question counts; the existing generator requires at least five
                questions for the selected subject and difficulty.
              </p>
            </>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-700">
              <CheckCircle2 aria-hidden="true" size={19} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-800">Latest saved result</h2>
              <p className="mt-0.5 text-xs text-slate-500">Read from your existing quiz history</p>
            </div>
          </div>

          {attemptError && (
            <div
              className="flex flex-col gap-3 border-b border-rose-100 bg-rose-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              role="alert"
            >
              <p className="text-sm text-rose-700">{attemptError}</p>
              <button
                className="min-h-9 w-fit rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                disabled={attemptLoading}
                onClick={() => setReloadKey((value) => value + 1)}
                type="button"
              >
                Retry
              </button>
            </div>
          )}

          {attemptLoading ? (
            <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500" role="status">
              <LoaderCircle aria-hidden="true" className="animate-spin text-violet-700" size={18} />
              Loading your latest result…
            </div>
          ) : attemptError ? (
            <EmptyState
              compact
              icon={CheckCircle2}
              title="Result unavailable"
              description="Retry the existing latest-result request."
            />
          ) : !latestAttempt ? (
            <EmptyState
              compact
              icon={CheckCircle2}
              title="No saved quiz attempts"
              description="Your latest saved quiz result will appear here."
            />
          ) : (
            <div className="p-5 sm:p-6">
              <p className="text-sm font-medium text-slate-500">{latestAttempt.subject}</p>
              <div className="mt-3 flex items-end gap-2">
                <span className="text-4xl font-semibold tracking-tight text-violet-700">
                  {latestAttempt.score}%
                </span>
                <span className="pb-1 text-sm text-slate-500">score</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {latestAttempt.correctAnswers} of {latestAttempt.totalQuestions} correct
              </p>
              {latestAttempt.createdAt && (
                <p className="mt-5 inline-flex items-center gap-2 text-xs text-slate-500">
                  <CalendarClock aria-hidden="true" size={14} />
                  {formatAttemptDate(latestAttempt.createdAt)}
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
