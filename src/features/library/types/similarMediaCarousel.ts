import type { SimilarShow } from '@/features/show';
import type { SimilarMovie } from '@/features/movie';

export type SimilarMediaCarouselProps = {
  similarMedia: SimilarShow[] | SimilarMovie[];
};
