import { normalizeRole } from '../types/auth';
import { apiClient } from './apiClient';

export interface StudentProfile {
  id: number | string;
  role?: string | null;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  gender?: string | null;
  date_of_joining?: string | null;
  class_name?: string | null;
  subject?: string | null;
}

interface StudentProfileResponse {
  success?: boolean;
  message?: string;
  user?: StudentProfile;
}

export async function fetchStudentProfile(
  studentId: number,
  signal: AbortSignal,
): Promise<StudentProfile> {
  const response = await apiClient.get<StudentProfileResponse>('/get_user_profile.php', {
    params: { user_id: studentId },
    signal,
  });
  const profile = response.data.user;
  if (response.data.success !== true || !profile) {
    throw new Error(response.data.message || 'get_user_profile.php returned no student profile.');
  }
  if (Number(profile.id) !== studentId || normalizeRole(profile.role) !== 'student') {
    throw new Error('get_user_profile.php did not return the signed-in student account.');
  }
  return profile;
}
