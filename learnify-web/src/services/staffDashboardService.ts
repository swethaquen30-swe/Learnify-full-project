import { apiClient } from './apiClient';
import { fetchStaffProfile, type StaffProfile } from './staffProfileService';

interface CountResponse {
  success?: boolean;
  message?: string;
  count?: number | string;
}

export interface StaffDashboardData {
  profile: StaffProfile | null;
  studentCount: number | null;
  errors: string[];
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown request error.';
}

async function fetchStudentCount(signal: AbortSignal): Promise<number> {
  const response = await apiClient.get<CountResponse>('/get_total_students.php', { signal });
  if (response.data.success !== true) {
    throw new Error(response.data.message || 'get_total_students.php returned an unsuccessful response.');
  }

  const count = Number(response.data.count);
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error('get_total_students.php returned an invalid count.');
  }
  return count;
}

export async function fetchStaffDashboardData(
  staffId: number,
  signal: AbortSignal,
): Promise<StaffDashboardData> {
  const [profileResult, countResult] = await Promise.allSettled([
    fetchStaffProfile(staffId, signal),
    fetchStudentCount(signal),
  ]);

  if (signal.aborted) {
    throw new Error('Staff dashboard request was cancelled.');
  }

  const errors: string[] = [];
  const profile =
    profileResult.status === 'fulfilled'
      ? profileResult.value
      : (errors.push(`Profile: ${errorText(profileResult.reason)}`), null);
  const studentCount =
    countResult.status === 'fulfilled'
      ? countResult.value
      : (errors.push(`Student count: ${errorText(countResult.reason)}`), null);

  if (!profile && studentCount === null) {
    throw new Error(errors.join(' '));
  }

  return { profile, studentCount, errors };
}
