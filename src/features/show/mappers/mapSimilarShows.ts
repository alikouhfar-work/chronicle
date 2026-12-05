import { mapSimilar as mapSimilarBase } from '@/features/media';
import type { SimilarShow, SimilarShowRaw } from '@/features/show/types/similarShow';

export const mapSimilarShows = (
  similarShows: SimilarShowRaw[],
  genreDictionary: Map<number, string>,
): Omit<SimilarShow, 'isTracked'>[] =>
  mapSimilarBase(similarShows, genreDictionary, 'tv') as Omit<SimilarShow, 'isTracked'>[];
