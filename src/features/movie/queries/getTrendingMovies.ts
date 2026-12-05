import { fetchTrendingRaw } from '@/features/media/server';
import { attachTrackedFlags } from '@/features/media/server';
import { mapTrendingMovies } from '@/features/movie/mappers/mapTrendingMovies';
import type { TrendingMovie, TrendingMovieRaw } from '@/features/movie/types/trending';
import { getTrackedMoviesLookup } from '@/features/movie/services/getTrackedMoviesLookup';

export const getTrendingMovies = async (): Promise<TrendingMovie[]> => {
  try {
    const { results, genreDictionary } = await fetchTrendingRaw<TrendingMovieRaw>('movie');
    const mapped = mapTrendingMovies(results, genreDictionary);

    return attachTrackedFlags(mapped, getTrackedMoviesLookup);
  } catch {
    return [];
  }
};
