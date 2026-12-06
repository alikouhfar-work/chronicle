'use client';

import { IconSearch } from '@tabler/icons-react';
import type { SearchPaletteTriggerProps } from '@/app/_components/types/palette';

/**
 * The palette's only visible affordance.
 *
 * A button, not an input: ⌘K is the real entry point, and a header input that looks
 * live but does nothing until you click it is a lie. Stating the shortcut here is
 * what makes the palette discoverable rather than folklore.
 */
export const SearchPaletteTrigger = ({ onOpen }: SearchPaletteTriggerProps) => (
  <button
    type="button"
    onClick={onOpen}
    aria-label="Search (Command K)"
    className="relative flex h-9 min-w-0 items-center gap-2 rounded-pill border border-line-control bg-surface-sunken pr-2.5 pl-3 text-xs font-medium text-ink-subtle transition-colors after:absolute after:-inset-1 after:content-[''] hover:border-accent-ink hover:text-ink-secondary md:min-w-[188px]"
  >
    <IconSearch size={15} aria-hidden />
    <span className="hidden flex-1 text-left md:inline">Search</span>
    <kbd className="hidden rounded-xs border border-line bg-surface-soft px-1.5 py-0.5 font-mono text-micro md:inline">
      ⌘K
    </kbd>
  </button>
);
