import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { IconNotes } from '@tabler/icons-react';
import { auth } from '@/infra/auth/auth';
import { NOTES_PAGE_COPY, NOTE_PAGE_SIZE, NotesTimelineView } from '@/features/notes';
import { listNotesForUser } from '@/features/notes/server';
import { PageShell } from '@/shared/ui/PageShell';
import { EmptyState } from '@/shared/ui/EmptyState';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Your notes',
  description: 'Every private note you wrote, newest first.',
};

/**
 * The one place that lists notes across titles. Notes stay private and
 * many-per-title, so this reads them all and resolves each title from the
 * viewer's own library — nothing here is a cross-account read.
 *
 * Filtering moved into the list. The old control was a `GET` form that
 * round-tripped to the server on every submit, which meant a full navigation and a
 * loading state to re-read rows the browser already held: the page is scoped to the
 * viewer and capped at `NOTE_PAGE_SIZE`. `searchParams.q` went with it.
 *
 * The `notes.length === 0` branch is the genuinely empty notebook, which keeps the
 * shared `EmptyState` and its "browse your library" way out. A filter that matches
 * nothing is a different state and belongs to the view, which can tell the two
 * apart — this page never can, because it runs before the filter exists.
 */
const NotesIndexPage = async () => {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect('/login');

  const notes = await listNotesForUser({ userId });

  if (notes.length === 0) {
    return (
      <PageShell
        eyebrow={NOTES_PAGE_COPY.eyebrow}
        title={NOTES_PAGE_COPY.title}
        description={NOTES_PAGE_COPY.description}
      >
        <EmptyState
          icon={IconNotes}
          title="No notes yet"
          description="Open a film or episode, go to Personal Notes, and write the first one. Every note you write shows up here."
          action={
            <Link
              href="/library"
              className="apple-pill-btn mt-1 cursor-pointer border border-line bg-surface-soft px-4 py-2 text-xs font-semibold text-ink-secondary hover:bg-surface-soft-hover"
            >
              Browse your library
            </Link>
          }
          className="mx-auto max-w-xl"
        />
      </PageShell>
    );
  }

  return (
    <PageShell
      eyebrow={NOTES_PAGE_COPY.eyebrow}
      title={NOTES_PAGE_COPY.title}
      description={NOTES_PAGE_COPY.description}
      actions={
        <span className="apple-badge border border-accent-line bg-accent-bright/10 text-micro text-accent-ink tabular-nums">
          {notes.length}
          {notes.length === NOTE_PAGE_SIZE ? '+' : ''} {notes.length === 1 ? 'note' : 'notes'}
        </span>
      }
    >
      <NotesTimelineView notes={notes} />

      {notes.length === NOTE_PAGE_SIZE && (
        <p className="text-center text-micro text-ink-subtle">
          Showing the {NOTE_PAGE_SIZE} most recent notes.
        </p>
      )}
    </PageShell>
  );
};

export default NotesIndexPage;
