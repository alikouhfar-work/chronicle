import { mapTrending as mapTrendingBase } from '@/features/media';
import type { TrendingShow } from '@/features/show/types/trendingShow';
import type { TrendingShowRaw } from '@/features/show';

export const mapTrendingShows = (
  trendingShows: TrendingShowRaw[],
  genreDictionary: Map<number, string>,
): Omit<TrendingShow, 'isTracked'>[] =>
  mapTrendingBase(trendingShows, genreDictionary, 'tv') as Omit<TrendingShow, 'isTracked'>[];
