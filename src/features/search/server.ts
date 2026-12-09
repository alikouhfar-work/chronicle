/**
 * Server-only public surface for `search` (Constitution Article III.2).
 *
 * Every read here reaches TMDB through `tmdbFetchForUser` and enriches with the
 * viewer's tracked rows, so a Client Component must never import this file.
 */
export { searchPeople } from './queries/searchPeople';
export { getTitleDetails } from './queries/getTitleDetails';
export { searchMedia } from './queries/searchMedia';
