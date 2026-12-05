'use client';

import { IconCircleCheck } from '@tabler/icons-react';
import type { MouseEventHandler } from 'react';
import type { UpNextEpisodeCardWatchButtonProps } from '@/features/episode-season/types/upNextEpisodeCardWatchButton';
import { toggleEpisodeWatched } from '@/features/episode-season/actions/toggleEpisodeWatched';
import { useServerAction } from '@/shared/hooks/useServerAction';
import { ActionButton } from '@/shared/ui/ActionButton';

export const UpNextEpisodeCardWatchButton = ({
  showId,
  episodeId,
}: UpNextEpisodeCardWatchButtonProps) => {
  const { execute: markWatched, isPending } = useServerAction(toggleEpisodeWatched, {
    errorMessage: 'Couldn’t mark the episode as watched. Please try again.',
  });

  const handleWatchEpisode: MouseEventHandler<HTMLButtonElement> = (event) => {
    event.preventDefault();
    event.stopPropagation();
    markWatched(showId, episodeId);
  };

  return (
    <ActionButton
      onClick={handleWatchEpisode}
      isPending={isPending}
      icon={<IconCircleCheck size={14} />}
      title="Mark Episode as Watched"
      aria-label="Mark episode as watched"
      className="apple-pill-btn flex cursor-pointer items-center gap-1.5 bg-accent px-4 py-2 text-xs font-bold text-on-accent shadow-glow hover:bg-accent-strong aria-busy:cursor-wait aria-busy:opacity-80"
    >
      <span>Watched</span>
    </ActionButton>
  );
};
