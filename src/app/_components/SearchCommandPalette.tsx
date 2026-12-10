'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { IconLoader2, IconSearch, IconSearchOff, IconX } from '@tabler/icons-react';
import { IconButton } from '@/shared/ui/IconButton';
import { Input } from '@/shared/ui/Input';
import { usePaletteSearch } from '@/app/_components/hooks/usePaletteSearch';
import { usePaletteAdd } from '@/app/_components/hooks/usePaletteAdd';
import { usePaletteKeyboard } from '@/app/_components/hooks/usePaletteKeyboard';
import { SearchPaletteRow } from '@/app/_components/SearchPaletteRow';
import { groupPaletteEntries } from '@/features/search';
import type { PaletteEntry } from '@/features/search';
import type { SearchCommandPaletteProps } from '@/app/_components/types/palette';

/**
 * The search surface. There is no search route: ⌘K opens this over whatever the
 * user is already looking at, so reaching a title never costs a navigation.
 *
 * Rendered through a portal so it escapes the header's `backdrop-blur` containing
 * block — inside the header a fixed-position overlay is clipped to the header box.
 */
export const SearchCommandPalette = ({ open, onOpenChange }: SearchCommandPaletteProps) => {
  // The body owns the search state and is mounted only while open, so closing
  // discards the query and results. The alternative — keeping it mounted and
  // resetting in an effect — is the stored-then-cleared pattern this codebase has
  // been burned by, and lint rejects it.
  if (!open) return null;
  return <PaletteDialog onOpenChange={onOpenChange} />;
};

const PaletteDialog = ({ onOpenChange }: { onOpenChange: (open: boolean) => void }) => {
  const router = useRouter();
  const { query, setQuery, entries, loading, error, empty } = usePaletteSearch();
  const { add, addingId, isAdded } = usePaletteAdd();
  const dialogRef = useRef<HTMLDivElement>(null);

  const select = useCallback(
    async (entry: PaletteEntry): Promise<void> => {
      // A catalogue row is not in the library yet, so its `/library/<type>/<id>` URL
      // has no local row to render and lands on a not-found. Opening it therefore
      // means writing it first; a failed write stays in the palette with its toast,
      // because navigating would only show the error page.
      if (entry.kind === 'catalogue' && !isAdded(entry.id)) {
        const added = await add(entry);
        if (!added) return;
      }

      onOpenChange(false);
      router.push(entry.href);
    },
    [add, isAdded, onOpenChange, router],
  );

  const { activeIndex, setActive, inputRef } = usePaletteKeyboard({
    open: true,
    onOpenChange,
    entries,
    onSelect: select,
  });

  // The global shortcut. Lives here rather than in the header so any future mount
  // point gets ⌘K for free.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onOpenChange]);

  // Keep Tab inside the dialog. `aria-modal="true"` is a promise to assistive tech
  // that the rest of the page is inert, and the rest of the page is still focusable,
  // so without this a Tab walk lands on the header trigger behind the scrim — visible
  // focus on a control the user cannot see, which is worse than no dialog at all.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const selector =
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
      const stops = [...dialog.querySelectorAll<HTMLElement>(selector)].filter(
        (element) => element.offsetParent !== null,
      );
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (!first || !last) return;

      // A one-stop dialog (the common case: only the input is focusable) has to hold
      // focus itself, because there is no second stop to move to.
      if (first === last) {
        event.preventDefault();
        first.focus();
        return;
      }

      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
        return;
      }

      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  if (typeof document === 'undefined') return null;

  const groups = groupPaletteEntries(entries);
  const activeId = entries[activeIndex]?.id;

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex justify-center bg-scrim-strong/90 px-4 pt-[10vh] backdrop-blur-sm sm:px-6"
      onMouseDown={(event) => {
        // Only a click on the scrim itself closes: a drag that started inside the
        // panel and ended here must not dismiss the palette mid-selection.
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search Chronicle"
        className="flex h-[min(520px,calc(100vh-8rem))] w-full max-w-[660px] flex-col self-start overflow-hidden rounded-card border border-line-strong bg-surface shadow-popover"
      >
        <div className="flex min-h-14 shrink-0 items-center gap-3 border-b border-line px-4">
          <Input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search titles, cast, people, or jump to a page"
            aria-label="Search"
            role="combobox"
            aria-expanded={groups.length > 0}
            aria-controls="palette-results"
            aria-activedescendant={activeId ? `palette-row-${activeId}` : undefined}
            variant="default"
            size="md"
            prefix={<IconSearch size={17} aria-hidden />}
            inputClassName="font-medium"
            className="h-full rounded-none border-0 bg-transparent hover:border-0"
          />
          {loading && <IconLoader2 size={15} className="shrink-0 animate-spin text-ink-subtle" aria-hidden />}
          <kbd className="hidden shrink-0 rounded-xs border border-line bg-surface-soft px-1.5 py-0.5 font-mono text-micro text-ink-subtle sm:inline">
            esc
          </kbd>
          <IconButton
            type="button"
            variant="outline"
            tone="neutral"
            size="md"
            onClick={() => onOpenChange(false)}
            aria-label="Close search"
            icon={<IconX size={16} />}
            className="sm:hidden"
          />
        </div>

        <div
          id="palette-results"
          role="listbox"
          aria-label="Search results"
          className="flex-1 overflow-y-auto px-1.5 py-1.5 [mask-image:linear-gradient(to_bottom,#000_calc(100%-22px),transparent)]"
        >
          {error && (
            <div className="px-3 py-8 text-center">
              <p className="m-0 text-sm font-bold text-ink">Search is unavailable</p>
              <p className="mx-auto mt-1 max-w-[42ch] text-xs leading-relaxed text-ink-muted">{error}</p>
            </div>
          )}

          {!error && empty && (
            <div className="px-3 py-8 text-center">
              <IconSearchOff size={26} className="mx-auto text-ink-subtle" aria-hidden />
              <p className="mt-2.5 mb-0 text-sm font-bold text-ink">Nothing matches “{query.trim()}”</p>
              <p className="mx-auto mt-1 max-w-[42ch] text-xs leading-relaxed text-ink-muted">
                Check the spelling, or search by title instead of name.
              </p>
            </div>
          )}

          {!error &&
            !empty &&
            groups.map((group) => (
              <div key={group.group}>
                <div className="flex items-center gap-2 px-2.5 pt-2.5 pb-1.5 text-micro font-bold tracking-wide text-ink-subtle uppercase">
                  {group.group}
                  <span className="rounded-pill border border-line px-1.5 font-mono text-micro">
                    {group.entries.length}
                  </span>
                </div>
                <ul className="m-0 list-none p-0">
                  {group.entries.map((entry) => (
                    <SearchPaletteRow
                      key={entry.id}
                      entry={entry}
                      active={entry.id === activeId}
                      onHover={() => setActive(entries.findIndex((item: PaletteEntry) => item.id === entry.id))}
                      onSelect={() => void select(entry)}
                      onAdd={() => void add(entry)}
                      adding={addingId === entry.id}
                      added={isAdded(entry.id)}
                    />
                  ))}
                </ul>
              </div>
            ))}

          {!error && !empty && query.trim().length === 0 && (
            <p className="mx-2.5 mt-1 mb-2 flex gap-2 px-1 text-xs leading-relaxed text-ink-muted">
              <IconSearch size={15} className="mt-0.5 shrink-0" aria-hidden />
              <span>Type to search your library, the catalogue, and the people on Chronicle.</span>
            </p>
          )}
        </div>

        <div className="hidden shrink-0 items-center gap-4 border-t border-line bg-surface-sunken px-3.5 py-2 text-micro whitespace-nowrap text-ink-subtle sm:flex">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded-xs border border-line bg-surface-soft px-1.5 py-0.5 font-mono text-micro">↑</kbd>
            <kbd className="rounded-xs border border-line bg-surface-soft px-1.5 py-0.5 font-mono text-micro">↓</kbd>
            navigate
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded-xs border border-line bg-surface-soft px-1.5 py-0.5 font-mono text-micro">↵</kbd>
            open
          </span>
          <span className="ml-auto inline-flex items-center gap-1.5">
            <kbd className="rounded-xs border border-line bg-surface-soft px-1.5 py-0.5 font-mono text-micro">⌘K</kbd>
            anywhere
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
};
