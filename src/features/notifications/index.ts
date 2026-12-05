export { NotificationBell } from '@/features/notifications/components/NotificationBell';

export { getUnreadCount } from '@/features/notifications/services/getUnreadCount';
export { listNotifications } from '@/features/notifications/services/listNotifications';

export { markAllNotificationsRead } from '@/features/notifications/actions/markAllNotificationsRead';
export { markNotificationRead } from '@/features/notifications/actions/markNotificationRead';

export type {
  MarkReadResult,
  NotificationItem,
  NotificationListResult,
  UnreadCountResult,
} from '@/features/notifications/types';

export {
  NOTIFICATION_LIST_LIMIT,
  MAX_UNREAD_BADGE,
} from '@/features/notifications/constants';

/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Everything below is what code OUTSIDE `src/features/notifications/` may import; this file
 * is the only legal entry point, and calling code must never deep-import an internal
 * file. The list was derived from real call sites, so it is the exported capability
 * set rather than the whole module, and internals stay unexported on purpose. Add a
 * re-export here only when a genuine external consumer needs it.
 */
