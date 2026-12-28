import {
  fetchRoleNotifications,
  type NotificationFeed,
  type NotificationRecord,
} from './notificationsService';

export type StaffNotification = NotificationRecord;

export async function fetchStaffNotifications(
  staffId: number,
  signal: AbortSignal,
): Promise<NotificationFeed> {
  return fetchRoleNotifications('staff', staffId, signal);
}
