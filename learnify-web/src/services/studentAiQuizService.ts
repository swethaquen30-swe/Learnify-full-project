import { apiClient } from './apiClient';

interface QuizSubjectsResponse {
  success?: boolean;
  message?: string;
  subjects?: string[];
  ai_ready?: boolean;
}

interface LatestQuizResultResponse {
  success?: boolean;
  message?: string;
  attempt?: {
    attempt_id?: number | string;
    student_id?: number | string;
    subject?: string;
    total_questions?: number | string;
    correct_answers?: number | string;
    score?: number | string;
    created_at?: string | null;
  };
}

interface StartQuizResponse {
  success?: boolean;
  message?: string;
  quiz_id?: unknown;
  questions?: unknown;
}

interface SubmitQuizResponse {
  success?: boolean;
  message?: string;
  score?: unknown;
  total?: unknown;
  percentage?: unknown;
  attempt_id?: unknown;
  ai_used?: unknown;
  results?: unknown;
}

export interface StudentQuizCatalog {
  subjects: string[];
  aiReady: boolean;
}

export interface StudentQuizAttempt {
  attemptId: number;
  subject: string;
  totalQuestions: number;
  correctAnswers: number;
  score: number;
  createdAt: string | null;
}

export type QuizDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface StudentQuizQuestion {
  id: number;
  question: string;
  options: [string, string, string, string];
}

export interface StartedStudentQuiz {
  quizId: string;
  questions: StudentQuizQuestion[];
}

export interface StudentQuizQuestionResult {
  questionId: number;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
}

export interface StudentQuizResult {
  correctAnswers: number;
  totalQuestions: number;
  percentage: number;
  attemptId: number | null;
  aiUsed: boolean | null;
  answers: StudentQuizQuestionResult[];
}

export interface SubmitStudentQuizInput {
  quizId: string;
  studentId: number;
  subject: string;
  answers: Record<string, string>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function quizInteger(value: unknown, field: string): number {
  const parsed = typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isSafeInteger(parsed)) {
    throw new Error(`The quiz API returned an invalid ${field}.`);
  }
  return parsed;
}

function requiredInteger(value: unknown, field: string): number {
  const parsed = typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isInteger(parsed)) {
    throw new Error(`get_latest_quiz_result.php returned an invalid ${field}.`);
  }
  return parsed;
}

export async function fetchStudentQuizCatalog(signal: AbortSignal): Promise<StudentQuizCatalog> {
  const response = await apiClient.get<QuizSubjectsResponse>('/get_quiz_subjects.php', { signal });
  if (response.data.success !== true) {
    throw new Error(response.data.message || 'get_quiz_subjects.php returned an unsuccessful response.');
  }
  if (
    !Array.isArray(response.data.subjects) ||
    response.data.subjects.some((subject) => typeof subject !== 'string')
  ) {
    throw new Error('get_quiz_subjects.php returned an invalid subjects list.');
  }

  return {
    subjects: response.data.subjects.map((subject) => subject.trim()).filter(Boolean),
    aiReady: response.data.ai_ready === true,
  };
}

function parseQuizQuestions(value: unknown): StudentQuizQuestion[] {
  if (!Array.isArray(value) || value.length !== 5) {
    throw new Error('start_quiz.php must return exactly 5 questions.');
  }

  const seenIds = new Set<number>();
  return value.map((entry, index) => {
    if (!isRecord(entry)) {
      throw new Error(`start_quiz.php returned an invalid question at position ${index + 1}.`);
    }

    const id = quizInteger(entry.id, 'question ID');
    const question = typeof entry.question === 'string' ? entry.question.trim() : '';
    const options: [string, string, string, string] = [
      typeof entry.option_a === 'string' ? entry.option_a.trim() : '',
      typeof entry.option_b === 'string' ? entry.option_b.trim() : '',
      typeof entry.option_c === 'string' ? entry.option_c.trim() : '',
      typeof entry.option_d === 'string' ? entry.option_d.trim() : '',
    ];
    if (
      id <= 0 ||
      seenIds.has(id) ||
      !question ||
      options.some((option) => !option)
    ) {
      throw new Error(`start_quiz.php returned incomplete question ${index + 1}.`);
    }
    seenIds.add(id);

    return {
      id,
      question,
      options,
    };
  });
}

export async function startStudentQuiz(
  subject: string,
  difficulty: QuizDifficulty,
): Promise<StartedStudentQuiz> {
  const normalizedSubject = subject.trim();
  if (!normalizedSubject) {
    throw new Error('Select a subject before starting the quiz.');
  }

  const response = await apiClient.post<StartQuizResponse>('/start_quiz.php', {
    subject: normalizedSubject,
    difficulty,
  });
  if (response.data.success !== true) {
    throw new Error(response.data.message || 'start_quiz.php returned an unsuccessful response.');
  }

  const quizId =
    typeof response.data.quiz_id === 'string' || typeof response.data.quiz_id === 'number'
      ? String(response.data.quiz_id).trim()
      : '';
  if (!quizId) {
    throw new Error('start_quiz.php returned no quiz ID.');
  }

  return {
    quizId,
    questions: parseQuizQuestions(response.data.questions),
  };
}

export async function submitStudentQuiz(
  input: SubmitStudentQuizInput,
): Promise<StudentQuizResult> {
  if (!input.quizId.trim() || input.studentId <= 0 || !input.subject.trim()) {
    throw new Error('The quiz submission is missing required student or quiz information.');
  }

  const response = await apiClient.post<SubmitQuizResponse>('/submit_quiz.php', {
    quiz_id: input.quizId,
    answers: input.answers,
    student_id: input.studentId,
    subject: input.subject,
    class: '',
  });
  if (response.data.success !== true) {
    throw new Error(response.data.message || 'submit_quiz.php returned an unsuccessful response.');
  }

  const correctAnswers = quizInteger(response.data.score, 'score');
  const totalQuestions = quizInteger(response.data.total, 'question total');
  const percentage = Number(response.data.percentage);
  if (
    totalQuestions <= 0 ||
    correctAnswers < 0 ||
    correctAnswers > totalQuestions ||
    !Number.isFinite(percentage) ||
    percentage < 0 ||
    percentage > 100
  ) {
    throw new Error('submit_quiz.php returned invalid score details.');
  }

  if (!Array.isArray(response.data.results)) {
    throw new Error('submit_quiz.php returned an invalid answer review.');
  }
  const answers = response.data.results.map((entry, index) => {
    if (
      !isRecord(entry) ||
      typeof entry.user_answer !== 'string' ||
      typeof entry.correct_answer !== 'string' ||
      typeof entry.is_correct !== 'boolean'
    ) {
      throw new Error(`submit_quiz.php returned an invalid answer at position ${index + 1}.`);
    }

    return {
      questionId: quizInteger(entry.question_id, 'result question ID'),
      selectedAnswer: entry.user_answer,
      correctAnswer: entry.correct_answer,
      isCorrect: entry.is_correct,
    };
  });

  const attemptId =
    response.data.attempt_id === null || response.data.attempt_id === undefined
      ? null
      : quizInteger(response.data.attempt_id, 'saved attempt ID');

  return {
    correctAnswers,
    totalQuestions,
    percentage,
    attemptId: attemptId !== null && attemptId > 0 ? attemptId : null,
    aiUsed: typeof response.data.ai_used === 'boolean' ? response.data.ai_used : null,
    answers,
  };
}

export async function fetchLatestStudentQuizAttempt(
  studentId: number,
  signal: AbortSignal,
): Promise<StudentQuizAttempt | null> {
  const response = await apiClient.get<LatestQuizResultResponse>('/get_latest_quiz_result.php', {
    params: { student_id: studentId },
    signal,
  });

  if (response.data.success !== true) {
    if (response.data.message?.trim().toLowerCase() === 'no attempts found') {
      return null;
    }
    throw new Error(
      response.data.message || 'get_latest_quiz_result.php returned an unsuccessful response.',
    );
  }

  const attempt = response.data.attempt;
  if (!attempt) {
    throw new Error('get_latest_quiz_result.php returned no attempt details.');
  }

  const returnedStudentId = requiredInteger(attempt.student_id, 'student ID');
  if (returnedStudentId !== studentId) {
    throw new Error('get_latest_quiz_result.php returned a different student account.');
  }

  const totalQuestions = requiredInteger(attempt.total_questions, 'question total');
  const correctAnswers = requiredInteger(attempt.correct_answers, 'correct answer count');
  const score = requiredInteger(attempt.score, 'score');
  const subject = typeof attempt.subject === 'string' ? attempt.subject.trim() : '';
  if (
    requiredInteger(attempt.attempt_id, 'attempt ID') <= 0 ||
    !subject ||
    totalQuestions <= 0 ||
    correctAnswers < 0 ||
    correctAnswers > totalQuestions ||
    score < 0 ||
    score > 100
  ) {
    throw new Error('get_latest_quiz_result.php returned invalid attempt details.');
  }

  if (
    attempt.created_at !== undefined &&
    attempt.created_at !== null &&
    typeof attempt.created_at !== 'string'
  ) {
    throw new Error('get_latest_quiz_result.php returned an invalid attempt date.');
  }

  return {
    attemptId: requiredInteger(attempt.attempt_id, 'attempt ID'),
    subject,
    totalQuestions,
    correctAnswers,
    score,
    createdAt: attempt.created_at?.trim() || null,
  };
}
