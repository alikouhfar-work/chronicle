import { fetchSimilarRaw } from '@/features/media/server';
import { attachTrackedFlags } from '@/features/media/server';
import { mapSimilarShows } from '@/features/show/mappers/mapSimilarShows';
import type { SimilarShow, SimilarShowRaw } from '@/features/show/types/similarShow';
import { getTrackedShowsLookup } from '@/features/show/services/getTrackedShowsLookup';

export const getSimilarShows = async (id: string): Promise<SimilarShow[]> => {
  try {
    const { results, genreDictionary } = await fetchSimilarRaw<SimilarShowRaw>('tv', id);
    const mapped = mapSimilarShows(results, genreDictionary);

    return attachTrackedFlags(mapped, getTrackedShowsLookup);
  } catch {
    return [];
  }
};
