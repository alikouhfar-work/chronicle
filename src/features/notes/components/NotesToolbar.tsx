'use client';

import { IconSearch, IconX } from '@tabler/icons-react';
import { Input } from '@/shared/ui/Input';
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
      <Input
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
        size="md"
        prefix={<IconSearch size={15} aria-hidden />}
        inputClassName="text-sm font-medium"
        suffix={
          <>
            {/* The `/` hint retires itself once the field is focused or has text —
                the same two conditions the hand-rolled toolbar encoded, expressed as
                variant rules on the slot. `group-has-[…]` needs `Input` to mark its
                box `group`, which is why the box carries that class. */}
            <kbd
              aria-hidden
              className="text-ink-subtle border-line rounded-xs border px-1.5 py-1 font-mono text-micro font-bold group-has-[input:not(:placeholder-shown)]:hidden group-focus-within:hidden max-sm:hidden"
            >
              /
            </kbd>
            {hasValue && (
              <button
                type="button"
                onClick={onClear}
                aria-label="Clear search"
                className="grid size-7.5 shrink-0 cursor-pointer place-items-center rounded-xs bg-surface-soft text-ink-muted transition-colors hover:bg-surface-soft-hover hover:text-ink"
              >
                <IconX size={12} aria-hidden />
              </button>
            )}
          </>
        }
        className="w-full max-w-[22rem] sm:max-w-none"
      />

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
