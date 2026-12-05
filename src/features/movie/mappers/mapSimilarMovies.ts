import { mapSimilar as mapSimilarBase } from '@/features/media';
import type { SimilarMovie, SimilarMovieRaw } from '@/features/movie/types/similarMovie';

export const mapSimilarMovies = (
  similarMovies: SimilarMovieRaw[],
  genreDictionary: Map<number, string>,
): Omit<SimilarMovie, 'isTracked'>[] =>
  mapSimilarBase(similarMovies, genreDictionary, 'movie') as Omit<SimilarMovie, 'isTracked'>[];
