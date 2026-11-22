'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { IconBell, IconCheck, IconLoader2 } from '@tabler/icons-react';
import { getUnreadCount } from '@/modules/notifications/services/getUnreadCount';
import { listNotifications } from '@/modules/notifications/services/listNotifications';
import { markAllNotificationsRead } from '@/modules/notifications/actions/markAllNotificationsRead';
import { markNotificationRead } from '@/modules/notifications/actions/markNotificationRead';
import { NOTIFICATION_POLL_INTERVAL_MS } from '@/modules/notifications/constants';
import { formatUnreadBadge } from '@/modules/notifications/lib/notificationFormat';
import { NotificationList } from '@/modules/notifications/components/NotificationList';
import type { NotificationItem } from '@/modules/notifications/types';

const documentVisible = (): boolean =>
  typeof document === 'undefined' || document.visibilityState !== 'hidden';

/**
 * Header notification bell. Polls the unread count on mount, on every
 * navigation, and on an interval — no websockets in this phase. Reads are
 * optimistic: the badge drops immediately and the server call reconciles.
 */
export const NotificationBell = () => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<NotificationItem[] | null>(null);
  const [loadingItems, setLoadingItems] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const refreshCount = useCallback(async () => {
    try {
      const result = await getUnreadCount();
      if (result.success) setUnreadCount(result.unreadCount);
    } catch {
      // The badge keeps its last known value; a failed poll is silent.
    }
  }, []);

  // One effect for mount, navigation and polling. A hidden tab does no work at
  // all — nobody can see the badge, and a backgrounded tab used to keep a
  // request per minute alive — then refreshes once when it becomes visible.
  // Deliberately keyed on `pathname`: fetching from the render phase re-entered
  // itself while a server-action response streamed a new tree, which queued the
  // next action and looped.
  useEffect(() => {
    if (!documentVisible()) return;

    // refreshCount awaits the action before touching state, so nothing is set
    // synchronously here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshCount();

    const timer = setInterval(() => {
      if (documentVisible()) void refreshCount();
    }, NOTIFICATION_POLL_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (documentVisible()) void refreshCount();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [pathname, refreshCount]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleToggle = async () => {
    const next = !open;
    setOpen(next);
    if (next) {
      setLoadingItems(true);
      setError(null);
      try {
        const result = await listNotifications();
        if (result.success) {
          setItems(result.notifications);
        } else {
          setError(result.error ?? 'Could not load notifications.');
        }
      } catch {
        setError('Could not load notifications.');
      } finally {
        setLoadingItems(false);
      }
    }
  };

  const handleItemClick = (item: NotificationItem) => {
    // Optimistic read: the badge and row update now; the server reconciles.
    // Failures stay silent — the next poll restores the true count.
    setUnreadCount((previous) => Math.max(0, previous - (item.isRead ? 0 : 1)));
    setItems((previous) =>
      previous?.map((entry) => (entry.id === item.id ? { ...entry, isRead: true } : entry)) ??
      previous,
    );
    setOpen(false);
    // Reconcile once the server has invalidated the cached count: the click
    // also navigates, and the next page's mount fetch can otherwise win the
    // race and restore the stale number for a full poll interval.
    void markNotificationRead(item.id)
      .then(() => refreshCount())
      .catch(() => undefined);
  };

  const handleMarkAll = async () => {
    if (markingAll) return;
    setMarkingAll(true);
    const previousItems = items;
    const previousCount = unreadCount;
    setUnreadCount(0);
    setItems((current) => current?.map((entry) => ({ ...entry, isRead: true })) ?? current);
    try {
      const result = await markAllNotificationsRead();
      if (!result.success) throw new Error(result.error);
      void refreshCount();
    } catch {
      setItems(previousItems);
      setUnreadCount(previousCount);
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => void handleToggle()}
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Notifications"
        className="relative flex size-9 cursor-pointer items-center justify-center rounded-pill border border-line text-ink-muted transition-colors hover:border-accent-ink hover:text-ink"
      >
        <IconBell size={16} />
        {unreadCount > 0 && (
          <span
            aria-live="polite"
            className="absolute -top-1 -right-1 flex min-h-5 min-w-5 items-center justify-center rounded-pill border border-accent-line bg-accent px-1 text-micro font-bold text-ink shadow-card shadow-accent/20"
          >
            {formatUnreadBadge(unreadCount)}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute top-full right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-card border border-line bg-surface-sunken/95 shadow-2xl backdrop-blur-xl sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="text-xs font-bold tracking-tight text-ink uppercase">
              Notifications
            </span>
            <button
              type="button"
              onClick={() => void handleMarkAll()}
              disabled={markingAll || unreadCount === 0}
              className="flex cursor-pointer items-center gap-1 rounded-pill px-2 py-1 text-micro font-semibold text-accent-ink transition-colors hover:bg-accent-bright/10 hover:text-accent-tint disabled:cursor-not-allowed disabled:opacity-40"
            >
              {markingAll ? (
                <IconLoader2 size={12} className="animate-spin motion-reduce:animate-none" />
              ) : (
                <IconCheck size={12} />
              )}
              Mark all as read
            </button>
          </div>

          <div aria-live="polite">
            <NotificationList
              items={items ?? []}
              loading={loadingItems}
              error={error}
              onItemClick={handleItemClick}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
