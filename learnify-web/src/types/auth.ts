import type { UserRole } from './navigation';

export interface AuthSession {
  userId: number;
  role: UserRole;
}

export interface LoginApiResponse {
  status?: boolean;
  message?: string;
  user_id?: number | string;
  role?: string;
}

export function normalizeRole(value: unknown): UserRole | null {
  if (typeof value !== 'string') {
    return null;
  }

  const role = value.trim().toLowerCase();
  return role === 'admin' || role === 'staff' || role === 'student' ? role : null;
}

export function formatRole(role: UserRole): string {
  return role.charAt(0).toUpperCase() + role.slice(1);
}
