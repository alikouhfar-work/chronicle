export type ShowDetailsEpisodeCardToggleButtonProps = {
  episodeId: string;
  episodeName: string;
  episodeNumber: number;
  seasonName: string;
  isWatched: boolean;
  rewatchCount: number;
  /** Aired earlier episodes of the season that are not watched yet. */
  previousUnwatchedCount: number;
  /** Aired earlier episodes of the season that have at least one watch. */
  previousWatchedCount: number;
};
