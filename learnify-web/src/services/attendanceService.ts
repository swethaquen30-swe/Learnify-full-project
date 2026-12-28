import { apiClient } from './apiClient';

export type AttendanceMark = 'P' | 'A';

export interface AttendanceStudent {
  id: number | string;
  full_name: string;
  class_name?: string | null;
}

export interface AttendanceRecord {
  student_id: number | string;
  status: string;
}

export interface AttendanceSubmission {
  staff_id: number;
  class_name: string;
  attendance_date: string;
  attendance: { student_id: number; status: AttendanceMark }[];
}

interface ApiResponse {
  success?: boolean;
  message?: string;
}

interface StudentsResponse extends ApiResponse {
  students?: AttendanceStudent[];
}

interface AttendanceResponse extends ApiResponse {
  attendance?: AttendanceRecord[];
}

function requireSuccess(response: ApiResponse, endpoint: string): string {
  if (response.success !== true) {
    throw new Error(response.message || `${endpoint} returned an unsuccessful response.`);
  }
  return response.message || 'Attendance saved successfully.';
}

export async function fetchAttendanceStudents(signal: AbortSignal): Promise<AttendanceStudent[]> {
  const response = await apiClient.get<StudentsResponse>('/get_students_for_attendance.php', { signal });
  requireSuccess(response.data, 'get_students_for_attendance.php');
  if (!Array.isArray(response.data.students)) {
    throw new Error('get_students_for_attendance.php returned an invalid student list.');
  }
  return response.data.students;
}

export async function fetchClassAttendance(
  className: string,
  date: string,
  signal: AbortSignal,
): Promise<AttendanceRecord[]> {
  const response = await apiClient.get<AttendanceResponse>('/get_class_attendance.php', {
    params: { class_name: className, date },
    signal,
  });
  requireSuccess(response.data, 'get_class_attendance.php');
  if (!Array.isArray(response.data.attendance)) {
    throw new Error('get_class_attendance.php returned an invalid attendance list.');
  }
  return response.data.attendance;
}

export async function submitAttendance(submission: AttendanceSubmission): Promise<string> {
  const response = await apiClient.post<ApiResponse>('/submit_attendance.php', submission);
  return requireSuccess(response.data, 'submit_attendance.php');
}
