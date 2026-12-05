
/**
 * Server-only public surface for `movie` (Constitution Article III.2).
 *
 * Everything here reaches Prisma, `next/headers` or a `server-only` guard, so a
 * Client Component must never import it. It is a separate entry point from
 * `index.ts` precisely so the main barrel stays safe to reach from the browser: an
 * ESM re-export is unconditional, and one server module in a client graph fails
 * `next build` with "You're importing a module that depends on next/headers" or an
 * unresolved Node builtin.
 */
export { getTrackedMovie } from './services/getTrackedMovie';
export { getTrackedMovies } from './services/getTrackedMovies';
export { getTrackedMoviesLookup } from './services/getTrackedMoviesLookup';
export { getUpcomingMovies } from './services/getUpcomingMovies';
export { addMovie } from './actions/addMovie';
export { getMovieCredits } from './queries/getMovieCredits';
export { getSimilarMovies } from './queries/getSimilarMovies';
export { getTrendingMovies } from './queries/getTrendingMovies';
export { mapMovieSearchResult } from './mappers/mapMovieSearchResult';
export { mapSimilarMovies } from './mappers/mapSimilarMovies';
export { mapTrendingMovies } from './mappers/mapTrendingMovies';
