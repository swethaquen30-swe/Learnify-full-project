import { apiClient } from './apiClient';

export type AnnouncementAudience = 'Student' | 'Staff' | 'Both';

export interface AnnouncementRecord {
  id: number | string;
  title?: string | null;
  message?: string | null;
  send_to?: string | null;
  created_at?: string | null;
  is_scheduled?: number | string | boolean | null;
  scheduled_at?: string | null;
}

export interface NewAnnouncement {
  title: string;
  message: string;
  send_to: AnnouncementAudience;
  is_scheduled: 0 | 1;
  scheduled_at: string | null;
  created_by: number;
}

interface ApiResponse {
  success?: boolean;
  message?: string;
}

interface AnnouncementsResponse extends ApiResponse {
  announcements?: AnnouncementRecord[];
}

function requireSuccess(response: ApiResponse, endpoint: string): string {
  if (response.success !== true) {
    throw new Error(response.message || `${endpoint} returned an unsuccessful response.`);
  }
  return response.message || 'Announcement saved successfully.';
}

export async function fetchAnnouncements(
  signal: AbortSignal,
  role?: AnnouncementAudience,
): Promise<AnnouncementRecord[]> {
  const response = await apiClient.get<AnnouncementsResponse>(
    '/get_announcements.php',
    role ? { params: { role }, signal } : { signal },
  );
  requireSuccess(response.data, 'get_announcements.php');
  if (!Array.isArray(response.data.announcements)) {
    throw new Error('get_announcements.php returned an invalid announcements list.');
  }
  return response.data.announcements;
}

export async function createAnnouncement(announcement: NewAnnouncement): Promise<string> {
  const response = await apiClient.post<ApiResponse>('/add_announcement.php', announcement);
  return requireSuccess(response.data, 'add_announcement.php');
}
