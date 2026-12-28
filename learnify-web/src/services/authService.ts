import axios from 'axios';
import { apiClient } from './apiClient';
import type { LoginApiResponse } from '../types/auth';
import type { UserRole } from '../types/navigation';

interface ApiErrorResponse {
  message?: unknown;
}

export async function authenticate(
  email: string,
  password: string,
  role: UserRole,
): Promise<LoginApiResponse> {
  const response = await apiClient.post<LoginApiResponse>('/login.php', {
    email,
    password,
    role: role.charAt(0).toUpperCase() + role.slice(1),
  });

  return response.data;
}

export function getRequestErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message.trim()) {
      return message;
    }

    if (error.response) {
      return `${fallback} (HTTP ${error.response.status}).`;
    }

    return 'Could not reach the Learnify server. Check XAMPP and your API configuration.';
  }

  return error instanceof Error ? error.message : fallback;
}
