import { MAX_UNREAD_BADGE } from '@/features/notifications/constants';
import type { NotificationItem } from '@/features/notifications/types';

/** Badge copy, capped so a large count cannot widen the header control. */
export const formatUnreadBadge = (unreadCount: number): string =>
  unreadCount > MAX_UNREAD_BADGE ? `${MAX_UNREAD_BADGE}+` : String(unreadCount);

/**
 * Defensive by design: notifications are a denormalized snapshot, and rows
 * written by an out-of-date Prisma client can reach the browser without the
 * snapshot fields. A malformed row must never crash the header.
 */
export const actorDisplayName = (item: NotificationItem): string =>
  item.actor?.name?.trim() || item.actor?.username || 'Someone';

export const notificationText = (item: NotificationItem): string => {
  const title = item.mediaTitle?.trim() || 'a title you follow';
  return `${actorDisplayName(item)} mentioned you in a comment on ${title}`;
};

const notificationDate = (item: NotificationItem): Date | null => {
  const created = new Date(item.createdAt);
  return Number.isNaN(created.getTime()) ? null : created;
};

export const notificationTime = (item: NotificationItem): string =>
  notificationDate(item)?.toLocaleString() ?? '';

export const notificationIsoTime = (item: NotificationItem): string =>
  notificationDate(item)?.toISOString() ?? '';
