import type { NotificationItem } from '@/features/notifications/types';

export type NotificationListProps = {
  items: NotificationItem[];
  loading: boolean;
  error: string | null;
  onItemClick: (item: NotificationItem) => void;
};
