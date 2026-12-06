import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/infra/auth/auth';
import { listNotifications } from '@/features/notifications/server';
import { NotificationPageList } from '@/features/notifications';
import { PageShell } from '@/shared/ui/PageShell';
import type { NotificationItem } from '@/features/notifications';

export const metadata: Metadata = {
  title: 'Notifications',
  description: 'Mentions, replies and follows across Chronicle.',
  // A personal inbox is not shareable content; keep it out of crawlers and out of
  // the generated social cards entirely.
  robots: { index: false, follow: false },
};

/**
 * Notifications as a page.
 *
 * The bell used to live in the header. Search now occupies that slot, and a popover
 * showing the latest 8 was the wrong shape anyway: it had no history, no filters,
 * and "mark all read" lived in a 240px panel. This page keeps the history.
 */
const NotificationsPage = async () => {
  const session = await auth().catch(() => null);
  if (!session?.user?.id) redirect('/login');

  const result = await listNotifications();
  const items: NotificationItem[] = result.success ? result.notifications : [];

  return (
    <PageShell
      width="default"
      eyebrow="Your account"
      title="Notifications"
      description="Mentions, replies and follows. Newest first."
    >
      <NotificationPageList items={items} />

      <p className="text-xs text-ink-subtle">
        Looking for something? Press{' '}
        <kbd className="rounded-xs border border-line bg-surface-soft px-1.5 py-0.5 font-mono text-micro">
          ⌘K
        </kbd>{' '}
        or{' '}
        <Link href="/library" className="text-accent-ink hover:underline">
          browse your library
        </Link>
        .
      </p>
    </PageShell>
  );
};

export default NotificationsPage;
