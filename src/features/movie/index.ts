

export type { SimilarMovie } from './types/similarMovie';
export type { TrendingMovie, TrendingMovieRaw } from './types/trending';
export type { TrackedMovie } from './types/trackedMovie';
export type { MovieSearchResult, MovieSearchResultRaw } from './types/movieSearchResult';

/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Everything below is what code OUTSIDE `src/features/movie/` may import; this file
 * is the only legal entry point, and calling code must never deep-import an internal
 * file. The list was derived from real call sites, so it is the exported capability
 * set rather than the whole module, and internals stay unexported on purpose. Add a
 * re-export here only when a genuine external consumer needs it.
 */
export { deleteMovieFromLibrary } from './actions/deleteMovieFromLibrary';
export { updateMovieTrackingStatus } from './actions/updateMovieTrackingStatus';
export { movieStatusFilters } from './lib/statusFilters';
export type { AddMovieResult } from './types/addMovieResult';
export type { MovieStatusFilter } from './types/movieStatusFilter';
export type { TrackedMovieDetailsRaw } from './types/trackedMovie';
export type { SimilarMovieRaw } from './types/similarMovie';

export type { MappedUpcomingMovie } from './types/upcomingMovie';
