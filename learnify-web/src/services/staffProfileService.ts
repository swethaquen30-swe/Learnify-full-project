import { normalizeRole } from '../types/auth';
import { apiClient } from './apiClient';

export interface StaffProfile {
  id: number | string;
  role?: string | null;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  gender?: string | null;
  date_of_joining?: string | null;
  subject?: string | null;
}

interface ProfileResponse {
  success?: boolean;
  message?: string;
  staff?: StaffProfile;
  user?: StaffProfile;
}

function requireStaffProfile(profile: StaffProfile | undefined, userId: number): StaffProfile {
  if (!profile || Number(profile.id) !== userId || normalizeRole(profile.role) !== 'staff') {
    throw new Error('The Learnify API did not return the signed-in staff profile.');
  }
  return profile;
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown request error.';
}

export async function fetchStaffProfile(userId: number, signal: AbortSignal): Promise<StaffProfile> {
  let dedicatedError: unknown;

  try {
    const response = await apiClient.get<ProfileResponse>('/get_staff_profile.php', {
      params: { user_id: userId },
      signal,
    });
    if (response.data.success !== true) {
      throw new Error(response.data.message || 'get_staff_profile.php returned an unsuccessful response.');
    }
    return requireStaffProfile(response.data.staff, userId);
  } catch (error: unknown) {
    if (signal.aborted) {
      throw error;
    }
    dedicatedError = error;
  }

  try {
    const response = await apiClient.get<ProfileResponse>('/get_user_profile.php', {
      params: { user_id: userId },
      signal,
    });
    if (response.data.success !== true) {
      throw new Error(response.data.message || 'get_user_profile.php returned an unsuccessful response.');
    }
    return requireStaffProfile(response.data.user, userId);
  } catch (fallbackError: unknown) {
    if (signal.aborted) {
      throw fallbackError;
    }
    throw new Error(
      `Could not load the staff profile. Staff endpoint: ${errorText(dedicatedError)} Generic fallback: ${errorText(fallbackError)}`,
    );
  }
}
