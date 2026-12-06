import 'server-only';

import { getTrackedMovies } from '@/features/movie/server';
import { getTrackedShows } from '@/features/show/server';
import type { PaletteResults } from '@/features/discovery';

const LIMIT = 6;

/**
 * The user's own titles, matched against the local database.
 *
 * This exists because the catalogue half of search cannot be the whole answer. The
 * palette used to derive "In your library" by filtering whatever TMDB returned, which
 * meant that when the catalogue was unreachable — the normal state in Iran, where
 * direct TMDB access is blocked — the user could not find a title they already owned.
 * A blocked CDN should cost artwork, never access to your own library.
 *
 * So the library is searched from the database by name, independent of TMDB. The rows
 * are shaped like catalogue hits so nothing downstream needs to know the difference,
 * and the TMDB-only fields the palette never reads are filled with their empty value
 * rather than invented: no fabricated overview, no invented vote average.
 */
export const searchLibrary = async (query: string): Promise<PaletteResults['media']> => {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const [movies, shows] = await Promise.all([
    getTrackedMovies(undefined, undefined, trimmed).catch(() => []),
    getTrackedShows(undefined, undefined, trimmed).catch(() => []),
  ]);

  const movieHits: PaletteResults['media'] = movies.slice(0, LIMIT).map((movie) => ({
    id: movie.tmdbId,
    mediaType: 'movie',
    name: movie.name,
    posterPath: movie.posterPath ?? '',
    backdropPath: '',
    overview: '',
    genres: [],
    releaseDate: '',
    voteAverage: 0,
    originalLanguage: '',
    isTracked: true,
  }));

  const showHits: PaletteResults['media'] = shows.slice(0, LIMIT).map((show) => ({
    id: show.tmdbId,
    mediaType: 'tv',
    name: show.name,
    posterPath: show.posterPath ?? '',
    backdropPath: '',
    overview: '',
    genres: [],
    firstAirDate: '',
    voteAverage: 0,
    originCountry: [],
    originalLanguage: '',
    isTracked: true,
  }));

  return [...movieHits, ...showHits];
};
