import { apiClient } from './apiClient';

export interface NotificationRecord {
  id: number | string;
  title: string | null;
  message: string | null;
  created_at: string | null;
}

export interface NotificationFeed {
  notifications: NotificationRecord[];
  sourceWarnings: string[];
}

type NotificationRole = 'student' | 'staff';

interface ApiResponse {
  success?: boolean;
  message?: string;
  notifications?: unknown;
  announcements?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function normalizeRecords(value: unknown, endpoint: string): NotificationRecord[] {
  if (!Array.isArray(value)) {
    throw new Error(`${endpoint} returned an invalid notification list.`);
  }

  return value.map((entry, index) => {
    if (!isRecord(entry)) {
      throw new Error(`${endpoint} returned an invalid notification at position ${index + 1}.`);
    }

    const id = entry.id;
    if (
      (typeof id !== 'number' && typeof id !== 'string') ||
      String(id).trim() === ''
    ) {
      throw new Error(`${endpoint} returned a notification without a valid ID.`);
    }

    return {
      id,
      title: typeof entry.title === 'string' ? entry.title : null,
      message: typeof entry.message === 'string' ? entry.message : null,
      created_at: typeof entry.created_at === 'string' ? entry.created_at : null,
    };
  });
}

function readList(
  response: ApiResponse,
  field: 'notifications' | 'announcements',
  endpoint: string,
): NotificationRecord[] {
  if (response.success !== true) {
    throw new Error(response.message || `${endpoint} returned an unsuccessful response.`);
  }
  return normalizeRecords(response[field], endpoint);
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown request error.';
}

function mergeNotifications(
  first: NotificationRecord[],
  second: NotificationRecord[],
): NotificationRecord[] {
  const byId = new Map<string, NotificationRecord>();
  for (const notification of [...first, ...second]) {
    const key = String(notification.id);
    const current = byId.get(key);
    byId.set(key, {
      ...current,
      ...notification,
      title: notification.title ?? current?.title ?? null,
      message: notification.message ?? current?.message ?? null,
      created_at: notification.created_at ?? current?.created_at ?? null,
    });
  }

  return [...byId.values()].sort((firstNotification, secondNotification) => {
    const firstDate = Date.parse(firstNotification.created_at ?? '');
    const secondDate = Date.parse(secondNotification.created_at ?? '');
    return (Number.isFinite(secondDate) ? secondDate : 0) -
      (Number.isFinite(firstDate) ? firstDate : 0);
  });
}

export async function fetchRoleNotifications(
  role: NotificationRole,
  userId: number,
  signal: AbortSignal,
): Promise<NotificationFeed> {
  const legacyEndpoint =
    role === 'student' ? '/get_student_notifications.php' : '/get_staff_notifications.php';
  const legacyParams = role === 'student' ? { student_id: userId } : { staff_id: userId };
  const audience = role === 'student' ? 'Student' : 'Staff';

  const [legacyResult, announcementsResult] = await Promise.allSettled([
    apiClient
      .get<ApiResponse>(legacyEndpoint, { params: legacyParams, signal })
      .then(({ data }) => readList(data, 'notifications', legacyEndpoint)),
    apiClient
      .get<ApiResponse>('/get_announcements.php', { params: { role: audience }, signal })
      .then(({ data }) => readList(data, 'announcements', 'get_announcements.php')),
  ]);

  if (signal.aborted) {
    throw new Error('Notification request was cancelled.');
  }

  const sourceWarnings: string[] = [];
  let legacy: NotificationRecord[] = [];
  let announcements: NotificationRecord[] = [];
  if (legacyResult.status === 'fulfilled') {
    legacy = legacyResult.value;
  } else {
    sourceWarnings.push(`${legacyEndpoint}: ${errorText(legacyResult.reason)}`);
  }
  if (announcementsResult.status === 'fulfilled') {
    announcements = announcementsResult.value;
  } else {
    sourceWarnings.push(`get_announcements.php: ${errorText(announcementsResult.reason)}`);
  }

  if (legacyResult.status === 'rejected' && announcementsResult.status === 'rejected') {
    throw new Error(sourceWarnings.join(' '));
  }

  return {
    notifications: mergeNotifications(legacy, announcements),
    sourceWarnings,
  };
}
