import type { MediaRatingTarget } from '@/features/media';

export type RatingControlProps = {
  mediaType: MediaRatingTarget;
  targetId: string;
  value: number | null;
  label: string;
};
