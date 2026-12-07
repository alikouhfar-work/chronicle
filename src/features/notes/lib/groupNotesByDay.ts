import type { UserNoteEntry } from '@/features/notes/types';

/**
 * The notes index is read as a timeline, so the rows are grouped by the calendar
 * day they were written rather than listed flat.
 *
 * Day grouping is done on the CLIENT-facing date string, not on a `Date`, for one
 * specific reason: `getTimezoneOffset` differs between the server that renders the
 * first paint and the browser that hydrates it, so grouping by a `Date` in the server
 * component produced a group boundary that disagreed with the rendered timestamp for
 * any note written within a few hours of midnight. Keying on an ISO calendar date
 * computed at one place and passed down keeps the two identical.
 */
export type NoteDayGroup = {
  /** `YYYY-MM-DD`, the stable key for React and for tests. */
  key: string;
  /** `26 Nov 2026` — the axis label, already formatted. */
  label: string;
  notes: UserNoteEntry[];
};

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const toDayKey = (value: Date): string => {
  const year = value.getUTCFullYear();
  const month = `${value.getUTCMonth() + 1}`.padStart(2, '0');
  const day = `${value.getUTCDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const toDayLabel = (value: Date): string =>
  `${value.getUTCDate()} ${MONTHS[value.getUTCMonth()] ?? ''} ${value.getUTCFullYear()}`;

/**
 * Newest day first, newest note first within a day. The service already orders by
 * `createdAt desc`, so this only partitions — it never re-sorts, which keeps the
 * database's ordering (and its tie-break on `id`) authoritative.
 */
export const groupNotesByDay = (notes: UserNoteEntry[]): NoteDayGroup[] => {
  const groups: NoteDayGroup[] = [];
  const byKey = new Map<string, NoteDayGroup>();

  for (const note of notes) {
    const key = toDayKey(note.createdAt);
    let group = byKey.get(key);

    if (!group) {
      group = { key, label: toDayLabel(note.createdAt), notes: [] };
      byKey.set(key, group);
      groups.push(group);
    }

    group.notes.push(note);
  }

  return groups;
};

/**
 * The text a query is matched against: the note body AND the title it belongs to.
 *
 * Searching only the body was the behaviour being replaced — typing a show's name
 * found nothing unless the name happened to appear in the prose. Lowercased once
 * here rather than per keystroke in the filter.
 */
export const toSearchText = (note: UserNoteEntry): string =>
  [note.mediaTitle, note.mediaSubtitle, note.content]
    .filter((part): part is string => Boolean(part))
    .join(' ')
    .toLowerCase();

export const matchesQuery = (note: UserNoteEntry, query: string): boolean => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return toSearchText(note).includes(needle);
};

/**
 * Counts for one day group, so the axis can show "2 notes" beside the date and the
 * count follows the active filter instead of the original total.
 */
export const countLabel = (count: number): string => `${count} ${count === 1 ? 'note' : 'notes'}`;
