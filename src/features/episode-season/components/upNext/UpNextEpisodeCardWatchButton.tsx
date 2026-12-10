'use client';

import { IconCircleCheck } from '@tabler/icons-react';
import type { MouseEventHandler } from 'react';
import type { UpNextEpisodeCardWatchButtonProps } from '@/features/episode-season/types/upNextEpisodeCardWatchButton';
import { toggleEpisodeWatched } from '@/features/episode-season/actions/toggleEpisodeWatched';
import { useServerAction } from '@/shared/hooks/useServerAction';
import { Button } from '@/shared/ui/Button';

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
    <Button
      onClick={handleWatchEpisode}
      loading={isPending}
      icon={<IconCircleCheck size={14} />}
      title="Mark Episode as Watched"
      aria-label="Mark episode as watched"
      variant="solid"
      tone="accent"
      size="sm"
      className="font-bold"
    >
      <span>Watched</span>
    </Button>
  );
};
