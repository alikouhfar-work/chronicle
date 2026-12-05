'use client';

import { formatDistanceToNow } from 'date-fns';
import type { ProfileActivityItem } from '@/features/user/types/profileActivity';

/**
 * Relative time for one activity row, computed in the browser exactly as
 * `NoteTimestamp` does: the server's zone never reaches the user, and the first
 * paint carries a stable absolute date instead of a number that would differ
 * between the render and the hydrate.
 *
 * `suppressHydrationWarning` is the one concession — the text is expected to
 * change once, on mount, when the real clock replaces the absolute fallback.
 */
export const ProfileActivityTime = ({ at }: Pick<ProfileActivityItem, 'at'>) => {
  const date = at instanceof Date ? at : new Date(at);
  if (Number.isNaN(date.getTime())) return null;

  return (
    <time
      dateTime={date.toISOString()}
      className="shrink-0 text-micro text-ink-subtle"
      title={date.toISOString()}
      suppressHydrationWarning
    >
      {formatDistanceToNow(date, { addSuffix: true })}
    </time>
  );
};
