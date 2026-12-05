import { fetchSimilarRaw } from '@/features/media/server';
import { attachTrackedFlags } from '@/features/media/server';
import { mapSimilarMovies } from '@/features/movie/mappers/mapSimilarMovies';
import type { SimilarMovie, SimilarMovieRaw } from '@/features/movie/types/similarMovie';
import { getTrackedMoviesLookup } from '@/features/movie/services/getTrackedMoviesLookup';

export const getSimilarMovies = async (id: string): Promise<SimilarMovie[]> => {
  try {
    const { results, genreDictionary } = await fetchSimilarRaw<SimilarMovieRaw>('movie', id);
    const mapped = mapSimilarMovies(results, genreDictionary);

    return attachTrackedFlags(mapped, getTrackedMoviesLookup);
  } catch {
    return [];
  }
};
