'use client';

import { IconEye, IconLoader2 } from '@tabler/icons-react';
import { markShowWatched } from '@/features/show';
import type { LibraryDetailsShowWatchToggleProps } from '@/features/library/types/libraryDetailsShowWatchToggle';
import { useServerAction } from '@/shared/hooks/useServerAction';
import { DropdownItem } from '@/shared/ui/DropdownItem';

/**
 * The whole-show bulk write, as a row in the title's overflow menu.
 *
 * It is a one-off shortcut, not a fourth tracking state, so it belongs with the
 * other one-off action (Share) rather than competing with the status set for the
 * tracking line. Once the show is watched it disappears, because the status set
 * already says `Completed` and rewatch/unwatch are per episode.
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
