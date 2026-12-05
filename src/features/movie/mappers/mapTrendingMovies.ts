import { mapTrending as mapTrendingBase } from '@/features/media';
import type { TrendingMovie, TrendingMovieRaw } from '@/features/movie';

export const mapTrendingMovies = (
  trendingMovies: TrendingMovieRaw[],
  genreDictionary: Map<number, string>,
): Omit<TrendingMovie, 'isTracked'>[] =>
  mapTrendingBase(trendingMovies, genreDictionary, 'movie') as Omit<
    TrendingMovie,
    'isTracked'
  >[];
