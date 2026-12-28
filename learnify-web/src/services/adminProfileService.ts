import { normalizeRole } from '../types/auth';
import { apiClient } from './apiClient';

export interface AdminProfile {
  id: number | string;
  role?: string | null;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  gender?: string | null;
  date_of_joining?: string | null;
}

interface AdminProfileResponse {
  success?: boolean;
  message?: string;
  user?: AdminProfile;
}

export async function fetchAdminProfile(
  userId: number,
  signal: AbortSignal,
): Promise<AdminProfile> {
  const response = await apiClient.get<AdminProfileResponse>('/get_user_profile.php', {
    params: { user_id: userId },
    signal,
  });
  const profile = response.data.user;
  if (response.data.success !== true || !profile) {
    throw new Error(response.data.message || 'get_user_profile.php returned no admin profile.');
  }
  if (Number(profile.id) !== userId || normalizeRole(profile.role) !== 'admin') {
    throw new Error('get_user_profile.php did not return the signed-in administrator account.');
  }
  return profile;
}
