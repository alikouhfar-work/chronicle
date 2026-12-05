import type { TrackedMedia } from '@/features/library/types/trackedMedia';
import type { MediaType } from '@/shared/types/media';

export type LibraryCardProps = {
  media: TrackedMedia;
  mediaType: MediaType;
};
