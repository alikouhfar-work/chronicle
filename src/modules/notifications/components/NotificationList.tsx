import Link from 'next/link';
import { IconBell, IconLoader2 } from '@tabler/icons-react';
import {
  actorDisplayName,
  notificationIsoTime,
  notificationText,
  notificationTime,
} from '@/modules/notifications/lib/notificationFormat';
import type { NotificationListProps } from '@/modules/notifications/types/notificationList';
import { createMonogram } from '@/shared/lib/createMonogram';
import { EmptyState } from '@/shared/ui/EmptyState';

/** The bell popover's body: loading, failure, empty, or the mention rows. */
export const NotificationList = ({ items, loading, error, onItemClick }: NotificationListProps) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 px-4 py-8 text-xs text-ink-subtle">
        <IconLoader2 size={14} className="animate-spin motion-reduce:animate-none" />
        Loading notifications…
      </div>
    );
  }

  if (error) {
    return (
      <p role="alert" className="px-4 py-8 text-center text-xs text-danger">
        {error}
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={IconBell}
        title="No notifications yet"
        description="When someone mentions you in a review, it will show up here."
        compact
        className="m-3 border-0 bg-transparent"
      />
    );
  }

  return (
    <ul className="max-h-96 divide-y divide-line overflow-y-auto">
      {items.map((item) => {
        const actorName = actorDisplayName(item);
        return (
          <li key={item.id}>
            <Link
              href={item.href}
              onClick={() => onItemClick(item)}
              className={`flex items-start gap-3 px-4 py-3 transition-colors hover:bg-surface-soft ${
                item.isRead ? 'opacity-60' : ''
              }`}
            >
              {item.actor?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.actor.image}
                  alt=""
                  className="size-9 shrink-0 rounded-pill border border-line object-cover"
                />
              ) : (
                <div className="flex size-9 shrink-0 items-center justify-center rounded-pill border border-accent-line bg-accent-bright/15 text-micro font-bold text-accent-ink">
                  {createMonogram(actorName).slice(0, 2) || 'CU'}
                </div>
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-xs leading-relaxed text-ink-secondary">
                  {notificationText(item)}
                </span>
                <time
                  dateTime={notificationIsoTime(item)}
                  className="mt-0.5 block text-micro text-ink-subtle"
                >
                  {notificationTime(item)}
                </time>
              </span>
              {!item.isRead && (
                <span
                  aria-label="Unread"
                  className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent-strong"
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
