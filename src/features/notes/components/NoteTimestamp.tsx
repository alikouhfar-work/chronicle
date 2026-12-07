'use client';

import { formatDistanceToNow } from 'date-fns';
import { clsx } from 'clsx';
import type { NoteTimestampProps } from '@/features/notes/types/noteTimestamp';

/**
 * Relative time is computed in the browser so the server's timezone never leaks
 * into a user-visible date (the same reason WP-10 moved the rest of the
 * formatting client-side).
 */
export const NoteTimestamp = ({ value, className, title }: NoteTimestampProps) => {
  const date = value instanceof Date ? value : new Date(value);
  const text = Number.isNaN(date.getTime())
    ? ''
    : formatDistanceToNow(date, { addSuffix: true });

  return (
    <time
      dateTime={date.toISOString()}
      title={title}
      className={clsx('text-micro text-ink-subtle shrink-0', className)}
    >
      {text}
    </time>
  );
};
