/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Type-only: the person page's props shape. Every runtime read/component is in
 * `server.ts` because it reaches TMDB and the tracked-media lookups.
 */
export type { PersonDetailsPageProps } from './types/personDetailsPage';
