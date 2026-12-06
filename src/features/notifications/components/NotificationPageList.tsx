import Link from 'next/link';
import { IconBell } from '@tabler/icons-react';
import {
  actorDisplayName,
  notificationIsoTime,
  notificationText,
  notificationTime,
} from '@/features/notifications/lib/notificationFormat';
import { getMonogramLetter } from '@/shared/lib/monogram';
import { EmptyState } from '@/shared/ui/EmptyState';
import type { NotificationPageListProps } from '@/features/notifications/types/notificationPageList';

/**
 * The notifications page's body.
 *
 * Deliberately not `NotificationList`: that component is the bell popover's body and
 * takes `loading`/`error`/`onItemClick`, because the popover fetches on open and
 * marks read on click. This page is server-rendered and each row is a real link, so
 * the props are honestly different rather than defaulted to satisfy a signature.
 */
export const NotificationPageList = ({ items }: NotificationPageListProps) => {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={IconBell}
        title="Nothing yet"
        description="When someone mentions you in a review or starts following you, it lands here."
      />
    );
  }

  return (
    <ul className="m-0 list-none border-t border-line p-0">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={item.href}
            className={`flex items-start gap-3 border-b border-line py-3.5 transition-colors hover:bg-surface-soft ${
              item.isRead ? '' : 'border-l-2 border-l-accent-strong pl-3'
            }`}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-pill bg-accent-soft text-micro font-bold text-accent-ink">
              {getMonogramLetter(actorDisplayName(item))}
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">
                {notificationText(item)}
              </span>
              <span className="mt-0.5 block text-micro text-ink-subtle">
                <time dateTime={notificationIsoTime(item)}>{notificationTime(item)}</time>
                {item.mediaTitle ? ` · ${item.mediaTitle}` : ''}
              </span>
            </span>

            {!item.isRead && (
              <span
                aria-label="Unread"
                className="mt-1.5 size-1.5 shrink-0 rounded-pill bg-accent-bright"
              />
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
};
