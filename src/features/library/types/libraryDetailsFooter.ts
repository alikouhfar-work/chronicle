import type { Credits } from '@/features/discovery';
import type { SimilarShow } from '@/features/show';
import type { SimilarMovie } from '@/features/movie';

export type LibraryDetailsFooterProps = {
  credits: Credits | null;
  similarMedia: SimilarShow[] | SimilarMovie[];
};
