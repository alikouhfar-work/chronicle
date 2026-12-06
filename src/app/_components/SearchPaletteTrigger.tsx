'use client';

import { IconSearch } from '@tabler/icons-react';
import type { SearchPaletteTriggerProps } from '@/app/_components/types/palette';

/**
 * The palette's only visible affordance.
 *
 * A button, not an input: ⌘K is the real entry point, and a header input that looks
 * live but does nothing until you click it is a lie. Stating the shortcut here is
 * what makes the palette discoverable rather than folklore.
 *
 * Below `md` it is a SQUARE icon button — `size-9`, exactly the bell's and the
 * avatar's box — because the header's right cluster is three 36px squares, and a
 * 39px pill beside two 36px squares read as a misalignment rather than as emphasis.
 * From `md` the label and the shortcut appear and it becomes the wide pill the design
 * sheet shows.
 */
export const SearchPaletteTrigger = ({ onOpen }: SearchPaletteTriggerProps) => (
  <button
    type="button"
    onClick={onOpen}
    aria-label="Search (Command K)"
    className="relative flex size-9 items-center justify-center gap-2 rounded-pill border border-line-control bg-surface-sunken text-xs font-medium text-ink-subtle transition-colors after:absolute after:-inset-1 after:content-[''] hover:border-accent-ink hover:text-ink-secondary md:h-9 md:w-auto md:min-w-[188px] md:justify-start md:pr-2.5 md:pl-3"
  >
    <IconSearch size={15} aria-hidden />
    <span className="hidden flex-1 text-left md:inline">Search</span>
    <kbd className="hidden rounded-xs border border-line bg-surface-soft px-1.5 py-0.5 font-mono text-micro md:inline">
      ⌘K
    </kbd>
  </button>
);
