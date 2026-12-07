'use client';

import { IconSearchOff } from '@tabler/icons-react';
import type { NotesEmptyResultProps } from '@/features/notes/types/notesFilter';

/**
 * What a filter with no matches shows.
 *
 * The advice adapts to the query: "try a shorter phrase" is useless advice for a
 * four-letter typo, which is the common case at that length, so a short query gets
 * the spelling hint instead. Generic comfort copy at the one moment the user is
 * stuck reads as boilerplate.
 */
export const NotesEmptyResult = ({ query, onClear }: NotesEmptyResultProps) => (
  <div className="border-line bg-surface-soft mt-7 flex flex-col items-center justify-center gap-2 rounded-card border border-dashed px-4 py-8 text-center">
    <span
      aria-hidden
      className="border-accent-line bg-accent-soft text-accent-ink rounded-xs grid place-items-center border p-2.5"
    >
      <IconSearchOff size={20} />
    </span>
    <p className="text-ink m-0 text-xs font-bold">No notes match “{query}”</p>
    <p className="text-ink-muted m-0 max-w-[34ch] text-xs leading-relaxed">
      {query.trim().length <= 5
        ? 'Check the spelling, or clear the search to see every note.'
        : 'Try a shorter phrase — the search looks at both the note text and the title it belongs to.'}
    </p>
    <button
      type="button"
      onClick={onClear}
      className="border-line bg-surface-soft text-ink-secondary hover:bg-surface-soft-hover mt-1 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-pill border px-4 text-xs font-semibold"
    >
      Clear search
    </button>
  </div>
);
