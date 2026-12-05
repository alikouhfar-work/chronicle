import { tmdbFetchForUser as tmdbFetch } from '@/infra/tmdb/forUser';
import { getGenreDictionary } from '@/features/discovery/genre';
import type { SearchResponse } from '@/features/discovery/search';
import type { SearchMediaResult } from '@/features/discovery/search/types/searchMediaResult';
import { mapSearchResult } from '@/features/discovery/search/mappers/mapSearchResult';
import { getTrackedMoviesLookup } from '@/features/movie/server';
import { getTrackedShowsLookup } from '@/features/show/server';
import { toAppError, ValidationError } from '@/shared/lib/errors';

const MAX_QUERY_LENGTH = 200;

export const searchMedia = async (query: string): Promise<SearchMediaResult> => {
  if (!query.trim()) {
    return [];
  }

  if (query.trim().length > MAX_QUERY_LENGTH) {
    throw new ValidationError(`Search query must be ${MAX_QUERY_LENGTH} characters or fewer`);
  }

  try {
    const [searchResult, genreDictionary] = await Promise.all([
      tmdbFetch<SearchResponse>(`/search/multi?query=${encodeURIComponent(query)}`, {
        next: {
          revalidate: 300,
        },
      }),
      getGenreDictionary(),
    ]);

    const results = mapSearchResult(searchResult.results, genreDictionary);

    const movieTmdbIds = results
      .filter((result) => result.mediaType === 'movie')
      .map((result) => result.id);

    const showTmdbIds = results
      .filter((result) => result.mediaType === 'tv')
      .map((result) => result.id);

    const [trackedMoviesLookup, trackedShowsLookup] = await Promise.all([
      // Crawlers (and anonymous visitors) have no session; tracking state is
      // not part of the public payload, so degrade gracefully instead of
      // failing the whole search.
      getTrackedMoviesLookup(movieTmdbIds).catch(() => new Set<number>()),
      getTrackedShowsLookup(showTmdbIds).catch(() => new Set<number>()),
    ]);

    return results.map((result) => ({
      ...result,
      isTracked:
        result.mediaType === 'movie'
          ? trackedMoviesLookup.has(result.id)
          : trackedShowsLookup.has(result.id),
    }));
  } catch (error) {
    throw toAppError(error, 'Media search failed');
  }
};
