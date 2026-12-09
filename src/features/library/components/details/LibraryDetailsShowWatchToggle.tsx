'use client';

import { IconEye } from '@tabler/icons-react';
import { markShowWatched } from '@/features/show';
import type { LibraryDetailsShowWatchToggleProps } from '@/features/library/types/libraryDetailsShowWatchToggle';
import { useServerAction } from '@/shared/hooks/useServerAction';
import { ActionButton } from '@/shared/ui/ActionButton';
import { StatusBadge } from '@/shared/ui/StatusBadge';

/**
 * The whole-show bulk write, in the header's watch group.
 *
 * It used to live in the overflow menu as a full-width pill, next to a "Watch (n)"
 * pill that opened the same rewatch/unwatch dialog when the show was complete — two
 * controls, one dialog. Now an unwatched show gets the one action ("mark show
 * watched"), and a watched show gets a status label: rewatch and unwatch are the
 * `RewatchButton` beside it, which already owns that dialog and the history.
 */
export const LibraryDetailsShowWatchToggle = ({
  showId,
  showWatched,
}: LibraryDetailsShowWatchToggleProps) => {
  const { execute, isPending } = useServerAction(() => markShowWatched(showId), {
    errorMessage: 'Couldn’t update the show. Please try again.',
  });

  if (showWatched) {
    return <StatusBadge tone="success">Show watched</StatusBadge>;
  }

  return (
    <ActionButton
      onClick={() => void execute()}
      isPending={isPending}
      icon={<IconEye size={13} className="text-ink-muted" />}
      aria-label="Mark entire show as watched"
      className="h-control-sm inline-flex cursor-pointer items-center gap-1.5 rounded-control border border-line-control bg-surface-soft px-3 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:bg-surface-soft-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-wait aria-busy:opacity-80"
    >
      <span>Mark show watched</span>
    </ActionButton>
  );
};
