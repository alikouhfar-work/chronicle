import { fetchTrendingRaw } from '@/features/media/server';
import { attachTrackedFlags } from '@/features/media/server';
import { mapTrendingShows } from '@/features/show/mappers/mapTrendingShows';
import type { TrendingShow, TrendingShowRaw } from '@/features/show/types/trendingShow';
import { getTrackedShowsLookup } from '@/features/show/services/getTrackedShowsLookup';

export const getTrendingShows = async (): Promise<TrendingShow[]> => {
  try {
    const { results, genreDictionary } = await fetchTrendingRaw<TrendingShowRaw>('tv');
    const mapped = mapTrendingShows(results, genreDictionary);

    return attachTrackedFlags(mapped, getTrackedShowsLookup);
  } catch {
    return [];
  }
};
