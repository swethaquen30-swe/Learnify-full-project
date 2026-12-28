import { apiClient } from './apiClient';

export type SchoolEventType = 'Event' | 'Holiday';

export interface SchoolEvent {
  id: number | string;
  title?: string | null;
  description?: string | null;
  event_date?: string | null;
  type?: string | null;
}

export interface NewSchoolEvent {
  title: string;
  description: string;
  event_date: string;
  type: SchoolEventType;
  created_by: number;
}

interface ApiResponse {
  success?: boolean;
  message?: string;
}

interface EventsResponse extends ApiResponse {
  events?: SchoolEvent[];
}

function requireSuccess(response: ApiResponse, endpoint: string): string {
  if (response.success !== true) {
    throw new Error(response.message || `${endpoint} returned an unsuccessful response.`);
  }
  return response.message || 'Event saved successfully.';
}

export async function fetchEvents(signal: AbortSignal): Promise<SchoolEvent[]> {
  const response = await apiClient.get<EventsResponse>('/get_events.php', { signal });
  requireSuccess(response.data, 'get_events.php');
  if (!Array.isArray(response.data.events)) {
    throw new Error('get_events.php returned an invalid events list.');
  }
  return response.data.events;
}

export async function createEvent(event: NewSchoolEvent): Promise<string> {
  const response = await apiClient.post<ApiResponse>('/add_event.php', event);
  return requireSuccess(response.data, 'add_event.php');
}
