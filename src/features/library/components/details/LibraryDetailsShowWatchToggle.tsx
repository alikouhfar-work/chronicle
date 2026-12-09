'use client';

import { IconEye, IconLoader2 } from '@tabler/icons-react';
import { markShowWatched } from '@/features/show';
import type { LibraryDetailsShowWatchToggleProps } from '@/features/library/types/libraryDetailsShowWatchToggle';
import { useServerAction } from '@/shared/hooks/useServerAction';
import { DropdownItem } from '@/shared/ui/Dropdown';

/**
 * The whole-show bulk write, as a row in the title's overflow menu.
 *
 * It used to sit in the tracking row as a secondary button, competing with the
 * status control for the same line and reading like a fourth state. It is a
 * one-off shortcut, so it belongs with the other one-off actions; once the show is
 * watched it disappears, because the status set already says `Completed` and
 * rewatch/unwatch are `Watch (n)`.
 */
export const LibraryDetailsShowWatchToggle = ({
  showId,
  showWatched,
}: LibraryDetailsShowWatchToggleProps) => {
  const { execute, isPending } = useServerAction(() => markShowWatched(showId), {
    successMessage: 'Show marked as watched.',
    errorMessage: 'Couldn’t update the show. Please try again.',
  });

  if (showWatched) return null;

  return (
    <DropdownItem
      icon={isPending ? IconLoader2 : IconEye}
      disabled={isPending}
      onSelect={() => void execute()}
    >
      {isPending ? 'Marking every episode…' : 'Mark all episodes watched'}
    </DropdownItem>
  );
};
