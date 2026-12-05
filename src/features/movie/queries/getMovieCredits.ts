import { fetchCredits } from '@/features/media/server';
import type { Credits } from '@/features/discovery';

export const getMovieCredits = async (id: string): Promise<Credits | null> => {
  try {
    return await fetchCredits('movie', id);
  } catch {
    return null;
  }
};
