import { apiClient } from './apiClient';
import { fetchStudentProfile, type StudentProfile } from './studentProfileService';

interface AttendanceResponse {
  success?: boolean;
  message?: string;
  present?: number | string;
  absent?: number | string;
  total?: number | string;
  percent?: number | string;
}

export interface StudentAttendanceSummary {
  present: number;
  absent: number;
  total: number;
  percent: number;
}

export interface StudentDashboardData {
  profile: StudentProfile | null;
  attendance: StudentAttendanceSummary | null;
  errors: string[];
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown request error.';
}

function readCount(value: number | string | undefined, field: string): number {
  const count = Number(value);
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error(`get_student_attendance.php returned an invalid ${field}.`);
  }
  return count;
}

async function fetchAttendance(
  studentId: number,
  signal: AbortSignal,
): Promise<StudentAttendanceSummary> {
  const response = await apiClient.get<AttendanceResponse>('/get_student_attendance.php', {
    params: { student_id: studentId },
    signal,
  });
  if (response.data.success !== true) {
    throw new Error(
      response.data.message || 'get_student_attendance.php returned an unsuccessful response.',
    );
  }

  const percent = Number(response.data.percent);
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    throw new Error('get_student_attendance.php returned an invalid percentage.');
  }

  return {
    present: readCount(response.data.present, 'present count'),
    absent: readCount(response.data.absent, 'absent count'),
    total: readCount(response.data.total, 'total count'),
    percent,
  };
}

export async function fetchStudentDashboardData(
  studentId: number,
  signal: AbortSignal,
): Promise<StudentDashboardData> {
  const [profileResult, attendanceResult] = await Promise.allSettled([
    fetchStudentProfile(studentId, signal),
    fetchAttendance(studentId, signal),
  ]);

  if (signal.aborted) {
    throw new Error('Student dashboard request was cancelled.');
  }

  const errors: string[] = [];
  const profile =
    profileResult.status === 'fulfilled'
      ? profileResult.value
      : (errors.push(`Profile: ${errorText(profileResult.reason)}`), null);
  const attendance =
    attendanceResult.status === 'fulfilled'
      ? attendanceResult.value
      : (errors.push(`Attendance: ${errorText(attendanceResult.reason)}`), null);

  if (!profile && !attendance) {
    throw new Error(errors.join(' '));
  }

  return { profile, attendance, errors };
}
