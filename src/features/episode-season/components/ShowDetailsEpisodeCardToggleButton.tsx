'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { IconCircle } from '@tabler/icons-react';
import type { ShowDetailsEpisodeCardToggleButtonProps } from '@/features/episode-season/types/showDetailsEpisodeCardToggleButtonProps';
import type { EpisodeWatchScope } from '@/features/episode-season/types/episodeWatchScope';
import { addEpisodeRangeRewatch, addRewatch } from '@/features/rewatch';
import type { AddRewatchActionResult } from '@/features/rewatch';
import { toastError } from '@/shared/lib/toast';
import { ActionButton } from '@/shared/ui/ActionButton';

const WatchActionModal = dynamic(
  () => import('@/features/rewatch/components/WatchActionModal').then((m) => m.WatchActionModal),
  { ssr: false },
);
const EpisodeWatchScopeDialog = dynamic(
  () =>
    import('@/features/episode-season/components/EpisodeWatchScopeDialog').then(
      (m) => m.EpisodeWatchScopeDialog,
    ),
  { ssr: false },
);

/**
 * One episode's watch control.
 *
 * The click logs the episode, but the episode is part of a season: when earlier
 * episodes are in the opposite state, the control asks first (task of the scope
 * dialog) instead of quietly writing one row and leaving seven gaps. When there
 * is nothing to ask about — a premiere, or a season already in step — one click
 * is still one watch.
 */
export const ShowDetailsEpisodeCardToggleButton = ({
  episodeId,
  episodeName,
  episodeNumber,
  seasonName,
  isWatched,
  rewatchCount,
  previousUnwatchedCount,
  previousWatchedCount,
}: ShowDetailsEpisodeCardToggleButtonProps) => {
  const router = useRouter();
  const [optimistic, setOptimistic] = useState<{
    watched: boolean;
    count: number;
  } | null>(null);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [scope, setScope] = useState<EpisodeWatchScope | null>(null);
  const [isPending, startTransition] = useTransition();

  const watched = optimistic?.watched ?? isWatched;
  const count = optimistic?.count ?? rewatchCount;
  // A watched episode always represents at least one viewing.
  const displayCount = Math.max(count, 1);

  const log = (action: () => Promise<AddRewatchActionResult>) => {
    startTransition(async () => {
      const result = await action();

      if (!result.success) {
        toastError(result.error);
        return;
      }

      setOptimistic({ watched: true, count: result.rewatchCount });
      router.refresh();
    });
  };

  const handleWatch = () => {
    if (isPending) return;

    // A watched episode already has at least one log: the click is a rewatch or
    // an unwatch, and the earlier episodes may want the same treatment.
    if (watched || count >= 1) {
      if (previousWatchedCount > 0) {
        setScope('rewatch');
        return;
      }

      setIsOptionsOpen(true);
      return;
    }

    if (previousUnwatchedCount > 0) {
      setScope('watch');
      return;
    }

    log(() => addRewatch('episode', episodeId));
  };

  const handleScope = (includePrevious: boolean) => {
    const chosen = scope;
    setScope(null);

    if (!includePrevious || !chosen) {
      log(() => addRewatch('episode', episodeId));
      return;
    }

    log(() => addEpisodeRangeRewatch(episodeId, chosen));
  };

  const openOptions = () => {
    setScope(null);
    setIsOptionsOpen(true);
  };

  return (
    <>
      {scope && (
        <EpisodeWatchScopeDialog
          scope={scope}
          episodeNumber={episodeNumber}
          seasonName={seasonName}
          previousCount={scope === 'watch' ? previousUnwatchedCount : previousWatchedCount}
          onChoose={handleScope}
          onMoreOptions={openOptions}
          onClose={() => setScope(null)}
        />
      )}

      {isOptionsOpen && (
        <WatchActionModal
          mediaType="episode"
          mediaId={episodeId}
          title={episodeName}
          subtitle={`Episode ${episodeNumber}`}
          watchCount={displayCount}
          onRewatch={(nextCount) => setOptimistic({ watched: true, count: nextCount })}
          onUnwatch={(nextCount) => setOptimistic({ watched: false, count: nextCount })}
          onClose={() => setIsOptionsOpen(false)}
        />
      )}

      <ActionButton
        onClick={handleWatch}
        isPending={isPending}
        aria-haspopup={watched || count >= 1 || previousUnwatchedCount > 0 ? 'dialog' : undefined}
        pendingIcon={
          <span className="block size-4 animate-spin rounded-pill border-2 border-current border-t-transparent" />
        }
        icon={
          watched ? (
            <span className="text-micro leading-none font-bold">{displayCount}</span>
          ) : (
            <IconCircle size={20} />
          )
        }
        aria-pressed={watched}
        aria-label={
          watched
            ? `Episode options for ${episodeName}. ${displayCount} ${
                displayCount === 1 ? 'watch' : 'watches'
              } logged.`
            : `Mark ${episodeName} as watched`
        }
        title={watched ? 'Episode options' : 'Mark as watched'}
        className={`mt-0.5 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-pill transition-transform duration-150 active:scale-90 ${
          watched
            ? 'bg-accent-bright/15 text-accent-ink'
            : 'bg-surface-strong text-ink-subtle hover:text-ink-secondary'
        }`}
      />
    </>
  );
};
