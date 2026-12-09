/**
 * Server-only public surface for `genre` (Constitution Article III.2).
 *
 * `getGenreDictionary` is cached and reaches TMDB, so it must never be pulled
 * into a client graph by the main barrel.
 */
export { getGenreDictionary } from './queries/getGenreDictionary';
