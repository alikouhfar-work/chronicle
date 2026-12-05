import type { Credits } from '@/features/discovery';
import type { TrackedMedia } from '@/features/library/types/trackedMedia';
import type { MediaType } from '@/shared/types/media';

export type LibraryDetailsShareButtonProps = {
  media: TrackedMedia;
  mediaType: MediaType;
  credits: Credits | null;
};
