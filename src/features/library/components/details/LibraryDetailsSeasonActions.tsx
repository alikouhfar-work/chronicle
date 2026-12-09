'use client';

import { IconCheck, IconLoader2 } from '@tabler/icons-react';
import { markSeasonWatched } from '@/features/episode-season';
import type { LibraryDetailsSeasonActionsProps } from '@/features/library/types/libraryDetailsSeasonActions';
import { RewatchButton } from '@/features/rewatch';
import { useServerAction } from '@/shared/hooks/useServerAction';
import { ActionButton } from '@/shared/ui/ActionButton';
import { StatusBadge } from '@/shared/ui/StatusBadge';

/**
 * The season header's watch group.
 *
 * Marking a season watched is a secondary bulk write, so it is one 32px check
 * button next to `Watch (n)` rather than a labelled boxed button that outweighed
 * the season title. Once the season is watched the button is replaced by a
 * `Watched` label — rewatch and unwatch are `Watch (n)`, which owns that dialog.
 */
export const LibraryDetailsSeasonActions = ({
  showId,
  seasonId,
  seasonName,
  seasonWatched,
  seasonRewatchCount,
}: LibraryDetailsSeasonActionsProps) => {
  const { execute, isPending } = useServerAction(() => markSeasonWatched(showId, seasonId), {
    successMessage: `${seasonName} marked as watched.`,
    errorMessage: 'Couldn’t mark the season as watched. Please try again.',
  });

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {seasonWatched ? (
        <StatusBadge tone="success" dot={false}>
          Watched
        </StatusBadge>
      ) : (
        <ActionButton
          onClick={() => void execute()}
          isPending={isPending}
          aria-label={`Mark ${seasonName} as watched`}
          title={`Mark ${seasonName} as watched`}
          pendingIcon={<IconLoader2 size={14} className="animate-spin motion-reduce:animate-none" />}
          icon={<IconCheck size={15} aria-hidden />}
          className="text-ink-muted hover:text-ink inline-flex size-8 items-center justify-center rounded-control border border-line-control bg-surface-soft transition-colors hover:border-line-strong hover:bg-surface-soft-hover aria-busy:cursor-wait aria-busy:opacity-80"
        />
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
