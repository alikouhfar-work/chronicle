'use client';

import { IconChecks, IconLoader2 } from '@tabler/icons-react';
import { markSeasonWatched } from '@/features/episode-season';
import type { LibraryDetailsSeasonActionsProps } from '@/features/library/types/libraryDetailsSeasonActions';
import { useServerAction } from '@/shared/hooks/useServerAction';
import { ActionButton } from '@/shared/ui/ActionButton';
import { StatusBadge } from '@/shared/ui/StatusBadge';

/**
 * The season header's watch action: one bulk write, one icon.
 *
 * The double tick says "all of them", which is the whole meaning of the button;
 * a single tick read like the per-episode toggle sitting right below it. Once the
 * season is watched the button is replaced by a `Watched` label — the season has
 * no rewatch control of its own any more, that lives per episode (and the show's
 * actions menu holds the show-wide write).
 */
export const LibraryDetailsSeasonActions = ({
  showId,
  seasonId,
  seasonName,
  seasonWatched,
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
          icon={<IconChecks size={16} aria-hidden />}
          className="text-ink-muted hover:text-ink inline-flex size-8 items-center justify-center rounded-control border border-line-control bg-surface-soft transition-colors hover:border-line-strong hover:bg-surface-soft-hover aria-busy:cursor-wait aria-busy:opacity-80"
        />
      )}
    </div>
  );
};
