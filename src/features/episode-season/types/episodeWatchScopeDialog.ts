import type { EpisodeWatchScope } from '@/features/episode-season/types/episodeWatchScope';

export type EpisodeWatchScopeDialogProps = {
  scope: EpisodeWatchScope;
  episodeNumber: number;
  seasonName: string;
  /** Earlier episodes of the season the scope would include (already filtered by scope). */
  previousCount: number;
  onChoose: (includePrevious: boolean) => void;
  /** Rewatch only: the unwatch/history dialog behind the rewatch question. */
  onMoreOptions: () => void;
  onClose: () => void;
};
