'use client';

import { useCallback, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { addMediaAction } from '@/features/library';
import type { PaletteEntry } from '@/features/search';
import { toastError, toastSuccess } from '@/shared/lib/toast';
import type { UsePaletteAddResult } from '@/app/_components/types/palette';

/**
 * The palette's one write: a catalogue row becomes a library row.
 *
 * The palette used to render its "Add" chip as a badge, so a click fell through to
 * the row and navigated to `/library/<type>/<id>` — a page that reads the local
 * database, where the title did not exist yet. The result was a not-found instead of
 * an add. The write belongs here, next to the search that found the row.
 *
 * State is per-row and per-mount: `addedIds` holds the ids written during this run, so
 * the row can flip to "Added" without re-running the debounced search, and the dialog
 * unmounting clears it (the next search reads the database, which is now the truth).
 */
export const usePaletteAdd = (): UsePaletteAddResult => {
  const router = useRouter();
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [addingId, setAddingId] = useState<string | null>(null);
  // A second Enter while the first write is still open must not spend a second
  // request on the same title (state alone is a render behind the keystroke).
  const inFlight = useRef(new Set<string>());

  const isAdded = useCallback((id: string): boolean => addedIds.includes(id), [addedIds]);

  const add = useCallback(
    async (entry: PaletteEntry): Promise<boolean> => {
      if (entry.tmdbId === undefined || entry.mediaType === undefined) return false;
      if (inFlight.current.has(entry.id)) return false;

      inFlight.current.add(entry.id);
      setAddingId(entry.id);
      try {
        const result = await addMediaAction({
          tmdbId: entry.tmdbId,
          mediaType: entry.mediaType,
        });

        if (!result.success) {
          toastError(result.error, 'Couldn’t add this title. Please try again.');
          return false;
        }

        setAddedIds((ids) => (ids.includes(entry.id) ? ids : [...ids, entry.id]));
        toastSuccess(`${entry.title} is in your library`);
        // The page behind the palette now owns this title; refresh it so closing the
        // dialog lands on the updated library rather than the pre-write copy.
        router.refresh();
        return true;
      } catch (error) {
        toastError(error, 'Couldn’t add this title. Please try again.');
        return false;
      } finally {
        inFlight.current.delete(entry.id);
        setAddingId(null);
      }
    },
    [router],
  );

  return { add, addingId, isAdded };
};
