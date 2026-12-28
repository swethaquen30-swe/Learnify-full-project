import {
  fetchRoleNotifications,
  type NotificationFeed,
  type NotificationRecord,
} from './notificationsService';

export type StudentNotification = NotificationRecord;

export async function fetchStudentNotifications(
  studentId: number,
  signal: AbortSignal,
): Promise<NotificationFeed> {
  return fetchRoleNotifications('student', studentId, signal);
}
