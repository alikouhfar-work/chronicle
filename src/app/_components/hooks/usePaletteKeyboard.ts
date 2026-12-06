'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { UsePaletteKeyboardParams, UsePaletteKeyboardResult } from '@/app/_components/types/palette';

/**
 * Focus management and keyboard routing for the palette dialog.
 *
 * The active row is CLAMPED rather than reset. The stored index is kept and the value
 * handed to the UI is `Math.min(index, length - 1)`; resetting in an effect keyed on
 * `entries` is the stored-then-cleared pattern, which costs a render per result set
 * and briefly points past the end of a shorter list — so Enter could open a row the
 * user never saw highlighted.
 *
 * The listener is on `document`, not the panel: the input owns focus, so keys arrive
 * there, but Escape must also close after the user clicks a result row.
 */
export const usePaletteKeyboard = ({
  open,
  onOpenChange,
  entries,
  onSelect,
}: UsePaletteKeyboardParams): UsePaletteKeyboardResult => {
  const [rawIndex, setRawIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const lastIndex = Math.max(0, entries.length - 1);
  const activeIndex = Math.min(rawIndex, lastIndex);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onOpenChange(false);
        return;
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setRawIndex((index) => (entries.length === 0 ? 0 : (index + 1) % entries.length));
        return;
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setRawIndex((index) =>
          entries.length === 0 ? 0 : (index - 1 + entries.length) % entries.length,
        );
        return;
      }

      if (event.key === 'Enter') {
        const entry = entries[activeIndex];
        if (!entry) return;
        event.preventDefault();
        onSelect(entry);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, entries, activeIndex, onSelect, onOpenChange]);

  const setActive = useCallback((index: number): void => setRawIndex(index), []);

  return { activeIndex, setActive, inputRef };
};
