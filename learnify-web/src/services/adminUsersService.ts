import { apiClient } from './apiClient';

export type ManagedUserRole = 'Student' | 'Staff';

export interface AdminUser {
  id: number | string;
  role: string;
  full_name: string;
  email: string;
  phone?: string | null;
  gender?: string | null;
  date_of_joining?: string | null;
  class_name?: string | null;
  subject?: string | null;
}

export interface NewAdminUser {
  role: ManagedUserRole;
  full_name: string;
  email: string;
  password: string;
  phone: string;
  gender: string;
  date_of_joining: string;
  class_name: string;
  subject: string;
}

export interface AdminUserUpdate {
  id: number;
  full_name: string;
  email: string;
  phone: string;
}

interface ApiResponse {
  success?: boolean;
  message?: string;
}

interface UsersResponse extends ApiResponse {
  users?: AdminUser[];
}

function requireSuccess(response: ApiResponse, endpoint: string): string {
  if (response.success !== true) {
    throw new Error(response.message || `${endpoint} returned an unsuccessful response.`);
  }
  return response.message || 'Changes saved successfully.';
}

export async function fetchAdminUsers(signal: AbortSignal): Promise<AdminUser[]> {
  const response = await apiClient.post<UsersResponse>('/get_users.php', {}, { signal });
  requireSuccess(response.data, 'get_users.php');
  if (!Array.isArray(response.data.users)) {
    throw new Error('get_users.php returned an invalid users list.');
  }
  return response.data.users;
}

export async function createAdminUser(user: NewAdminUser): Promise<string> {
  const response = await apiClient.post<ApiResponse>('/add_user.php', user);
  return requireSuccess(response.data, 'add_user.php');
}

export async function updateAdminUser(user: AdminUserUpdate): Promise<string> {
  const response = await apiClient.post<ApiResponse>('/update_user.php', user);
  return requireSuccess(response.data, 'update_user.php');
}

export async function deleteAdminUser(id: number): Promise<string> {
  const response = await apiClient.post<ApiResponse>('/delete_user.php', { id });
  return requireSuccess(response.data, 'delete_user.php');
}
