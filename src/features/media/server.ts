
/**
 * Server-only public surface for `media` (Constitution Article III.2).
 *
 * Everything here reaches `next/headers` (via `tmdbFetchForUser`) or Prisma, so it
 * must never be imported by a Client Component. It is a separate entry point from
 * `index.ts` precisely so the client-safe barrel can stay client-safe: an ESM
 * re-export is unconditional, so mixing the two in one file ships server code to
 * the browser and fails the build.
 */
export { attachTrackedFlags } from './queries/attachTrackedFlags';
export { fetchCredits } from './queries/fetchCredits';
export { fetchSimilarRaw } from './queries/fetchSimilarRaw';
export { fetchTrendingRaw } from './queries/fetchTrendingRaw';
