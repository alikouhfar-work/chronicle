
/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * CLIENT-SAFE on purpose. This file is reachable from Client Components (through
 * `RatingControl`), so it must not eagerly re-export anything that pulls
 * `next/headers`, Prisma or `server-only` into the browser graph — an ESM
 * re-export is unconditional, and one stray server module breaks `next build`
 * with "You're importing a module that depends on next/headers".
 *
 * Server-only reads live in `./server`, which only server code may import.
 */
export { setMediaRating } from './actions/setMediaRating';
export { mapSimilar, mapTrending } from './mappers/mediaMappers';
export { buildTrackingTimestamps, deriveShowStatus } from './tracking';
export type { MediaSortFilter, MediaStatusFilter } from './types/media';
export type { MediaRatingTarget } from './types/mediaRating';
