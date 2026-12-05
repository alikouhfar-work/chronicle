export { ShowDetailsEpisodeCard } from './components/ShowDetailsEpisodeCard';
export { UpNextEpisodesSectionSkeleton } from './components/upNext/UpNextEpisodesSectionSkeleton';

export type { Episode, EpisodeRaw } from './types/episode';

/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Everything below is what code OUTSIDE `src/features/episode-season/` may import; this file
 * is the only legal entry point, and calling code must never deep-import an internal
 * file. The list was derived from real call sites, so it is the exported capability
 * set rather than the whole module, and internals stay unexported on purpose. Add a
 * re-export here only when a genuine external consumer needs it.
 */
export { markSeasonWatched } from './actions/markSeasonWatched';
export type { EpisodePageProps } from './types/episodePage';

export type { MappedUpcomingEpisode } from './types/upcomingEpisode';
export type { Season, SeasonRaw } from './types/season';
