
/**
 * Server-only public surface for `show` (Constitution Article III.2).
 *
 * Everything here reaches Prisma, `next/headers` or a `server-only` guard, so a
 * Client Component must never import it. It is a separate entry point from
 * `index.ts` precisely so the main barrel stays safe to reach from the browser: an
 * ESM re-export is unconditional, and one server module in a client graph fails
 * `next build` with "You're importing a module that depends on next/headers" or an
 * unresolved Node builtin.
 */
export { getSyncedTrackedShow } from './services/getSyncedTrackedShow';
export { getTrackedShows } from './services/getTrackedShows';
export { getTrackedShowsLookup } from './services/getTrackedShowsLookup';
export { syncStaleTrackedShows } from './services/syncStaleTrackedShows';
export { addShow } from './actions/addShow';
export { getShowCredits } from './queries/getShowCredits';
export { getSimilarShows } from './queries/getSimilarShows';
export { getTrendingShows } from './queries/getTrendingShows';
export { getAverageEpisodeRuntime } from './utils/getAverageEpisodeRuntime';
export { mapShowSearchResult } from './mappers/mapShowSearchResult';
export { mapSimilarShows } from './mappers/mapSimilarShows';
export { mapTrendingShows } from './mappers/mapTrendingShows';
