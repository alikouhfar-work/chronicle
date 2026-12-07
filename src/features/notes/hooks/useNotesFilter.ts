'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  countLabel,
  groupNotesByDay,
  matchesQuery,
} from '@/features/notes/lib/groupNotesByDay';
import type { UserNoteEntry } from '@/features/notes/types';
import type {
  NotesFilterState,
  UseNotesFilterResult,
} from '@/features/notes/types/notesFilter';

/**
 * The notes index's one piece of interactive state: the filter query.
 *
 * Filtering is local rather than a round trip. The page is already scoped to the
 * viewer and capped at `NOTE_PAGE_SIZE` rows by the service, so a keystroke that
 * posted to the server would re-read rows the browser is holding — and against a
 * slow connection would make the list flicker through a loading state for a filter
 * the client can apply in microseconds.
 *
 * Kept in a hook rather than the component because Article VI.1 puts interactive
 * state there, and because the filtering rule itself is tested directly.
 */
export const useNotesFilter = (notes: UserNoteEntry[]): UseNotesFilterResult => {
  const [query, setQuery] = useState<string>('');

  const groups = useMemo(() => {
    const visible = notes.filter((note) => matchesQuery(note, query));
    return groupNotesByDay(visible);
  }, [notes, query]);

  const shown = useMemo(
    () => groups.reduce((total, group) => total + group.notes.length, 0),
    [groups],
  );

  const state: NotesFilterState = useMemo(
    () => ({
      query,
      isFiltered: query.trim().length > 0,
      shown,
      total: notes.length,
      /** At rest the header badge already states the total; this reports a filter. */
      statusLabel: query.trim() ? `${shown} of ${countLabel(notes.length)}` : '',
    }),
    [query, shown, notes.length],
  );

  const clear = useCallback(() => setQuery(''), []);

  return { state, groups, setQuery, clear };
};
