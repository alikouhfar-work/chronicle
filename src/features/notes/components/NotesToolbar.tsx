'use client';

import { IconSearch } from '@tabler/icons-react';
import type { NotesToolbarProps } from '@/features/notes/types/notesFilter';

/**
 * The notes filter.
 *
 * Three decisions worth keeping:
 *
 *   - It filters as you type. The previous control was a `GET` form with a filled
 *     "Search" button, which reads as a page-level search and asked for a click
 *     before anything happened.
 *   - It is a text input, not `type="search"`. The native search input paints its
 *     own pill-shaped clear affordance inside the field, which fought the design
 *     and could not be styled; this one owns its clear button.
 *   - It is capped and sits in a toolbar row. Full-width inside the page frame it
 *     was the loudest element on a screen whose subject is the notes.
 *
 * The control reads as one object: the hairline becomes the accent on focus with a
 * soft ring, and the icon brightens with it.
 */
export const NotesToolbar = ({
  state,
  inputRef,
  onQueryChange,
  onClear,
}: NotesToolbarProps) => {
  const hasValue = state.query.length > 0;

  return (
    <div className="flex flex-wrap items-center gap-3.5 sm:gap-2">
      <div className="border-line flex h-11 w-full max-w-[22rem] items-center gap-2 rounded-control border bg-surface-sunken pr-1.5 pl-3 transition-[background] duration-150 focus-within:bg-surface sm:w-full sm:max-w-none [&:focus-within_.notes-hint]:hidden [&:has(input:not(:placeholder-shown))_.notes-hint]:hidden">
        <IconSearch size={15} aria-hidden className="text-ink-subtle shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={state.query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && state.query) {
              event.preventDefault();
              onClear();
            }
          }}
          placeholder="Search your notes"
          aria-label="Search your notes"
          aria-describedby="notes-filter-status"
          autoComplete="off"
          spellCheck={false}
          className="text-ink placeholder:text-ink-subtle h-full min-w-0 flex-1 border-0 bg-transparent text-sm font-medium"
        />
        <kbd
          aria-hidden
          className="notes-hint text-ink-subtle border-line rounded-xs shrink-0 border px-1.5 py-1 font-mono text-micro font-bold max-sm:hidden"
        >
          /
        </kbd>
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className={`rounded-xs after:absolute after:left-1/2 after:top-1/2 after:size-11 after:-translate-x-1/2 after:-translate-y-1/2 relative grid size-7.5 shrink-0 cursor-pointer place-items-center border-0 bg-surface-soft text-ink-muted transition-opacity duration-150 hover:bg-surface-soft-hover hover:text-ink ${
            hasValue ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      {/* Empty at rest: the page header badge already carries the total, so this
          line exists only to announce what a filter did. */}
      <p
        id="notes-filter-status"
        role="status"
        aria-live="polite"
        className={`m-0 text-micro text-accent-ink font-semibold tabular-nums ${
          state.isFiltered ? 'block' : 'hidden'
        }`}
      >
        {state.statusLabel}
      </p>
    </div>
  );
};
