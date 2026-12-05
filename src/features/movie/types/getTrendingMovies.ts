import type { TrendingMovieRaw } from '@/features/movie';

export type GetTrendingMoviesResponse = {
  results: TrendingMovieRaw[];
};
