import type { Episode } from '@/features/episode-season';

export type ShowDetailsEpisodeCardProps = {
  episode: Episode;
  showTmdbId: number;
  seasonName: string;
  /** Aired earlier episodes of the season that are not watched yet. */
  previousUnwatchedCount: number;
  /** Aired earlier episodes of the season that have at least one watch. */
  previousWatchedCount: number;
};
