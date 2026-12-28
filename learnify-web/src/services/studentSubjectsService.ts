import { fetchStudentProfile } from './studentProfileService';
import { apiClient } from './apiClient';

export interface StudentSubject {
  subject_name?: string | null;
  teacher_name?: string | null;
  schedule?: string | null;
  created_at?: string | null;
  progress?: number | string | null;
}

interface StudentSubjectsResponse {
  success?: boolean;
  message?: string;
  class_name?: string;
  subjects?: StudentSubject[];
}

export interface StudentClassSubjects {
  className: string;
  subjects: StudentSubject[];
}

export async function fetchSubjectsForClass(
  className: string,
  signal: AbortSignal,
): Promise<StudentSubject[]> {
  const normalizedClassName = className.trim();
  if (!normalizedClassName) {
    throw new Error('A class name is required to load subjects.');
  }

  const response = await apiClient.get<StudentSubjectsResponse>('/get_my_subjects.php', {
    params: { class_name: normalizedClassName },
    signal,
  });
  if (response.data.success !== true) {
    throw new Error(response.data.message || 'get_my_subjects.php returned an unsuccessful response.');
  }
  if (!Array.isArray(response.data.subjects)) {
    throw new Error('get_my_subjects.php returned an invalid subjects list.');
  }
  return response.data.subjects;
}

export async function fetchStudentSubjects(
  studentId: number,
  signal: AbortSignal,
): Promise<StudentClassSubjects> {
  const profile = await fetchStudentProfile(studentId, signal);
  const className = typeof profile.class_name === 'string' ? profile.class_name.trim() : '';
  if (!className) {
    throw new Error('No class is assigned in your student profile, so subjects cannot be loaded.');
  }

  return {
    className,
    subjects: await fetchSubjectsForClass(className, signal),
  };
}
