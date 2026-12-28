import { useState } from 'react';
import { AlertCircle, LoaderCircle, Play, RotateCcw } from 'lucide-react';
import {
  startStudentQuiz,
  submitStudentQuiz,
  type QuizDifficulty,
  type StudentQuizCatalog,
  type StudentQuizResult,
  type StartedStudentQuiz,
} from '../services/studentAiQuizService';

const difficulties: QuizDifficulty[] = ['Easy', 'Medium', 'Hard'];
const answerLetters = ['A', 'B', 'C', 'D'] as const;

interface StudentQuizPlayerProps {
  catalog: StudentQuizCatalog | null;
  catalogError: string | null;
  studentId: number | null;
  onSubmitted: () => void;
}

export default function StudentQuizPlayer({
  catalog,
  catalogError,
  studentId,
  onSubmitted,
}: StudentQuizPlayerProps) {
  const [subject, setSubject] = useState('');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('Easy');
  const [quiz, setQuiz] = useState<StartedStudentQuiz | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<StudentQuizResult | null>(null);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submissionUnconfirmed, setSubmissionUnconfirmed] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleStart() {
    if (!catalog || !studentId || !subject) {
      setActionError('Choose an available subject and sign in as a Student before starting.');
      return;
    }

    setStarting(true);
    setActionError(null);
    setResult(null);
    setSubmissionUnconfirmed(false);
    try {
      const startedQuiz = await startStudentQuiz(subject, difficulty);
      setQuiz(startedQuiz);
      setCurrentQuestion(0);
      setAnswers({});
    } catch (requestError: unknown) {
      setActionError(
        requestError instanceof Error ? requestError.message : 'Could not start the existing quiz.',
      );
    } finally {
      setStarting(false);
    }
  }

  async function handleNext() {
    if (!quiz) {
      return;
    }

    const question = quiz.questions[currentQuestion];
    if (!answers[String(question.id)]) {
      setActionError('Select an answer before continuing.');
      return;
    }
    setActionError(null);

    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion((index) => index + 1);
      return;
    }

    if (!studentId) {
      setActionError('Your Student session is unavailable; the quiz was not submitted.');
      return;
    }

    setSubmitting(true);
    try {
      const submittedResult = await submitStudentQuiz({
        quizId: quiz.quizId,
        studentId,
        subject,
        answers,
      });
      setResult(submittedResult);
      onSubmitted();
    } catch (requestError: unknown) {
      setSubmissionUnconfirmed(true);
      setActionError(
        requestError instanceof Error
          ? `${requestError.message} The server may have received the submission; it will not be retried automatically.`
          : 'The submission result could not be confirmed; it will not be retried automatically.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  function resetQuiz() {
    setQuiz(null);
    setResult(null);
    setAnswers({});
    setCurrentQuestion(0);
    setActionError(null);
    setSubmissionUnconfirmed(false);
  }

  const question = quiz?.questions[currentQuestion];
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-700">
          <Play aria-hidden="true" size={18} />
        </span>
        <div>
          <h2 className="font-semibold text-slate-800">Take a quiz</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Uses the existing PHP proxy and Django quiz service.
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
          Starting creates quiz records in the existing quiz service. Submitting saves the result
          through the existing PHP endpoints. These actions run only when you choose them and were
          not invoked during verification.
        </p>

        {actionError && (
          <div
            className={`mb-5 flex items-start gap-2 rounded-xl px-3.5 py-3 text-sm ${
              submissionUnconfirmed
                ? 'border border-amber-200 bg-amber-50 text-amber-900'
                : 'border border-rose-200 bg-rose-50 text-rose-700'
            }`}
            role="alert"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
            <p>{actionError}</p>
          </div>
        )}

        {catalogError ? (
          <p className="text-sm text-slate-500">
            Quiz setup is unavailable until the existing subject list endpoint responds.
          </p>
        ) : !catalog ? (
          <div className="flex items-center gap-2 text-sm text-slate-500" role="status">
            <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
            Loading existing quiz subjects…
          </div>
        ) : result ? (
          <div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{subject} · {difficulty}</p>
                <p className="mt-2 text-4xl font-semibold tracking-tight text-violet-700">
                  {result.correctAnswers} / {result.totalQuestions}
                </p>
                <p className="mt-1 text-sm text-slate-600">{result.percentage}%</p>
                <p className="mt-2 text-xs text-slate-500">
                  {result.aiUsed === null
                    ? 'Result returned by the existing quiz service.'
                    : result.aiUsed
                      ? 'The configured AI evaluator graded this quiz.'
                      : 'The existing deterministic grading fallback graded this quiz.'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {result.attemptId
                    ? `Saved MySQL attempt ${result.attemptId}.`
                    : 'The evaluator returned a result, but the PHP response did not confirm a saved MySQL attempt.'}
                </p>
              </div>
              <button
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 text-xs font-semibold text-white transition hover:bg-violet-800"
                onClick={resetQuiz}
                type="button"
              >
                <RotateCcw aria-hidden="true" size={14} />
                Back to quiz setup
              </button>
            </div>

            {result.answers.length > 0 && (
              <ol className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                {result.answers.map((answer, index) => {
                  const quizQuestion = quiz?.questions.find(
                    (entry) => entry.id === answer.questionId,
                  );
                  return (
                    <li
                      className="rounded-xl border border-slate-200 p-4"
                      key={`${answer.questionId}-${index}`}
                    >
                      <p className="text-sm font-medium text-slate-800">
                        {quizQuestion?.question || `Question ${index + 1}`}
                      </p>
                      <p className="mt-2 text-xs text-slate-600">
                        Your answer: {answer.selectedAnswer || 'No answer'}
                        {' · '}
                        Correct answer: {answer.correctAnswer}
                      </p>
                      <p className={`mt-1 text-xs font-semibold ${answer.isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {answer.isCorrect ? 'Correct' : 'Review this answer'}
                      </p>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        ) : question && quiz ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">
                  {subject} · {difficulty}
                </p>
                <h3 className="mt-1 font-semibold text-slate-900">
                  Question {currentQuestion + 1} of {quiz.questions.length}
                </h3>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 sm:w-40">
                <div
                  className="h-full rounded-full bg-violet-600 transition-all"
                  style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
                />
              </div>
            </div>

            <p className="mt-5 text-base font-medium leading-7 text-slate-900">
              {question.question}
            </p>
            <fieldset className="mt-4 space-y-2" disabled={submitting || submissionUnconfirmed}>
              <legend className="sr-only">Answer choices</legend>
              {question.options.map((option, index) => {
                const letter = answerLetters[index];
                const selected = answers[String(question.id)] === letter;
                return (
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                      selected
                        ? 'border-violet-300 bg-violet-50 text-violet-950'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                    key={letter}
                  >
                    <input
                      checked={selected}
                      className="mt-0.5 accent-violet-700"
                      name={`quiz-question-${question.id}`}
                      onChange={() => {
                        setAnswers((current) => ({ ...current, [String(question.id)]: letter }));
                        setActionError(null);
                      }}
                      type="radio"
                      value={letter}
                    />
                    <span className="font-semibold">{letter}.</span>
                    <span>{option}</span>
                  </label>
                );
              })}
            </fieldset>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                className="min-h-10 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
                disabled={currentQuestion === 0 || submitting || submissionUnconfirmed}
                onClick={() => setCurrentQuestion((index) => Math.max(0, index - 1))}
                type="button"
              >
                Previous
              </button>
              <button
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 text-xs font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={submitting || submissionUnconfirmed}
                onClick={() => void handleNext()}
                type="button"
              >
                {submitting && <LoaderCircle aria-hidden="true" className="animate-spin" size={15} />}
                {submitting
                  ? 'Submitting…'
                  : currentQuestion === quiz.questions.length - 1
                    ? 'Submit quiz'
                    : 'Next question'}
              </button>
            </div>

            {submissionUnconfirmed && (
              <button
                className="mt-4 text-xs font-semibold text-amber-900 underline underline-offset-2"
                onClick={resetQuiz}
                type="button"
              >
                Leave this quiz without resubmitting
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="block text-xs font-semibold text-slate-600">
              Subject
              <select
                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                disabled={!catalog.subjects.length || starting}
                onChange={(event) => setSubject(event.target.value)}
                value={subject}
              >
                <option value="">Select a subject</option>
                {catalog.subjects.map((catalogSubject) => (
                  <option key={catalogSubject} value={catalogSubject}>
                    {catalogSubject}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-semibold text-slate-600">
              Difficulty
              <select
                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                disabled={starting}
                onChange={(event) => {
                  const selectedDifficulty = event.target.value;
                  if (
                    selectedDifficulty === 'Easy' ||
                    selectedDifficulty === 'Medium' ||
                    selectedDifficulty === 'Hard'
                  ) {
                    setDifficulty(selectedDifficulty);
                  }
                }}
                value={difficulty}
              >
                {difficulties.map((level) => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </label>
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!subject || !studentId || starting}
              onClick={() => void handleStart()}
              type="button"
            >
              {starting && <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />}
              {starting ? 'Starting…' : 'Start quiz'}
            </button>
            {!catalog.subjects.length && (
              <p className="text-xs text-slate-500 sm:col-span-3">
                The existing quiz service returned no available subjects.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
