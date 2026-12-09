import { fetchCredits } from '@/features/media/server';
import type { Credits } from '@/features/credit';

export const getShowCredits = async (id: string): Promise<Credits | null> => {
  try {
    return await fetchCredits('tv', id);
  } catch {
    return null;
  }
};
