import { apiClient } from './apiClient';

interface ApiResponse {
  success?: boolean;
  message?: string;
}

interface CountResponse extends ApiResponse {
  count?: number | string;
}

interface AttendanceResponse extends ApiResponse {
  percent?: number | string;
}

export interface AdminHomeUser {
  id: number | string;
  role?: string | null;
  full_name?: string | null;
  class_name?: string | null;
  subject?: string | null;
}

export interface AdminHomeAnnouncement {
  id: number | string;
  title?: string | null;
  send_to?: string | null;
  created_at?: string | null;
}

export interface AdminHomeEvent {
  id: number | string;
  title?: string | null;
  event_date?: string | null;
  type?: string | null;
}

interface UsersResponse extends ApiResponse {
  users?: AdminHomeUser[];
}

interface AnnouncementsResponse extends ApiResponse {
  announcements?: AdminHomeAnnouncement[];
}

interface EventsResponse extends ApiResponse {
  events?: AdminHomeEvent[];
}

export interface AdminHomeData {
  students: number;
  staff: number;
  events: number;
  attendancePercent: number;
  users: AdminHomeUser[];
  announcements: AdminHomeAnnouncement[];
  upcomingEvents: AdminHomeEvent[];
}

function requireSuccess(response: ApiResponse, endpoint: string): void {
  if (response.success !== true) {
    throw new Error(response.message || `${endpoint} returned an unsuccessful response.`);
  }
}

function requireCount(value: number | string | undefined, label: string): number {
  const count = Number(value);
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error(`The ${label} endpoint returned an invalid count.`);
  }
  return count;
}

function requirePercent(value: number | string | undefined): number {
  const percent = Number(value);
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    throw new Error('The attendance endpoint returned an invalid percentage.');
  }
  return percent;
}

export async function fetchAdminHome(signal: AbortSignal): Promise<AdminHomeData> {
  const [
    studentsResponse,
    staffResponse,
    eventsCountResponse,
    attendanceResponse,
    usersResponse,
    announcementsResponse,
    eventsResponse,
  ] = await Promise.all([
    apiClient.get<CountResponse>('/get_total_students.php', { signal }),
    apiClient.get<CountResponse>('/get_total_staff.php', { signal }),
    apiClient.get<CountResponse>('/get_total_events.php', { signal }),
    apiClient.get<AttendanceResponse>('/get_overall_attendance.php', { signal }),
    apiClient.post<UsersResponse>('/get_users.php', {}, { signal }),
    apiClient.get<AnnouncementsResponse>('/get_announcements.php', { signal }),
    apiClient.get<EventsResponse>('/get_events.php', { signal }),
  ]);

  requireSuccess(studentsResponse.data, 'get_total_students.php');
  requireSuccess(staffResponse.data, 'get_total_staff.php');
  requireSuccess(eventsCountResponse.data, 'get_total_events.php');
  requireSuccess(attendanceResponse.data, 'get_overall_attendance.php');
  requireSuccess(usersResponse.data, 'get_users.php');
  requireSuccess(announcementsResponse.data, 'get_announcements.php');
  requireSuccess(eventsResponse.data, 'get_events.php');

  if (!Array.isArray(usersResponse.data.users)) {
    throw new Error('get_users.php returned an invalid users list.');
  }
  if (!Array.isArray(announcementsResponse.data.announcements)) {
    throw new Error('get_announcements.php returned an invalid announcements list.');
  }
  if (!Array.isArray(eventsResponse.data.events)) {
    throw new Error('get_events.php returned an invalid events list.');
  }

  return {
    students: requireCount(studentsResponse.data.count, 'get_total_students.php'),
    staff: requireCount(staffResponse.data.count, 'get_total_staff.php'),
    events: requireCount(eventsCountResponse.data.count, 'get_total_events.php'),
    attendancePercent: requirePercent(attendanceResponse.data.percent),
    users: usersResponse.data.users,
    announcements: announcementsResponse.data.announcements,
    upcomingEvents: eventsResponse.data.events,
  };
}
