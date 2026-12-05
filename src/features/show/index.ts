

export type { TrackedShow } from './types/trackedShow';
export type { SimilarShow } from './types/similarShow';
export type { TrendingShow, TrendingShowRaw } from './types/trendingShow';
export type { ShowSearchResult, ShowSearchResultRaw } from './types/showSearchResult';

/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Everything below is what code OUTSIDE `src/features/show/` may import; this file
 * is the only legal entry point, and calling code must never deep-import an internal
 * file. The list was derived from real call sites, so it is the exported capability
 * set rather than the whole module, and internals stay unexported on purpose. Add a
 * re-export here only when a genuine external consumer needs it.
 */
export { deleteShowFromLibrary } from './actions/deleteShowFromLibrary';
export { markShowWatched } from './actions/markShowWatched';
export { updateShowTrackingStatus } from './actions/updateShowTrackingStatus';
export { getShowLifecycle, showLifecycleConfig } from './lib/showLifecycle';
export { showStatusConfig } from './lib/showStatusConfig';
export { showStatusFilters } from './lib/statusFilters';
export type { AddShowResult } from './types/addShowResult';
export type { ShowDetailsRaw } from './types/showDetails';
export type { ShowLifecycle } from './types/showLifecycle';
export type { ShowStatusFilter } from './types/showStatusFilter';
export { getShowPosition } from './utils/getShowPosition';
export { getShowProgress } from './utils/getShowProgress';
export type { SimilarShowRaw } from './types/similarShow';
