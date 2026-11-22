import type { NotificationItem } from '@/modules/notifications/types';

export type NotificationListProps = {
  items: NotificationItem[];
  loading: boolean;
  error: string | null;
  onItemClick: (item: NotificationItem) => void;
};
