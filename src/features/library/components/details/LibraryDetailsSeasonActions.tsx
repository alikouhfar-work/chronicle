'use client';

import { IconCircleCheck } from '@tabler/icons-react';
import { markSeasonWatched } from '@/features/episode-season';
import type { LibraryDetailsSeasonActionsProps } from '@/features/library/types/libraryDetailsSeasonActions';
import { RewatchButton } from '@/features/rewatch';
import { useServerAction } from '@/shared/hooks/useServerAction';
import { ActionButton } from '@/shared/ui/ActionButton';
import { StatusBadge } from '@/shared/ui/StatusBadge';

/**
 * The season header's watch group: the one bulk write and the watch history.
 *
 * Three changes of placement, each removing a duplicate rather than adding one:
 *  - an unwatched season gets a single "mark season watched" action, and a watched
 *    season gets a status label instead of a button that re-opened the rewatch
 *    dialog the history control already opens;
 *  - the group sits on the season header's own line, not stacked above it in an
 *    end-aligned column;
 *  - the "shortfall" sentence is gone. It explained a derived rewatch threshold to
 *    someone who had simply watched a season once, and read like an error.
 */
export const LibraryDetailsSeasonActions = ({
  showId,
  seasonId,
  seasonName,
  seasonWatched,
  seasonRewatchCount,
}: LibraryDetailsSeasonActionsProps) => {
  const { execute, isPending } = useServerAction(() => markSeasonWatched(showId, seasonId), {
    errorMessage: 'Couldn’t mark the season as watched. Please try again.',
  });

  return (
    <div className="flex flex-wrap items-center gap-2 self-end">
      {seasonWatched ? (
        <StatusBadge tone="success">Season watched</StatusBadge>
      ) : (
        <ActionButton
          onClick={() => void execute()}
          isPending={isPending}
          icon={<IconCircleCheck size={13} className="text-ink-muted" />}
          aria-label={`Mark ${seasonName} as watched`}
          className="h-control-sm inline-flex cursor-pointer items-center gap-1.5 rounded-control border border-line-control bg-surface-soft px-3 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:bg-surface-soft-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-wait aria-busy:opacity-80"
        >
          <span>Mark season watched</span>
        </ActionButton>
      )}

      <RewatchButton
        mediaType="season"
        mediaId={seasonId}
        initialCount={seasonRewatchCount}
        watched={seasonWatched}
        historyTitle={seasonName}
        variant="compact"
      />
    </div>
  );
};
