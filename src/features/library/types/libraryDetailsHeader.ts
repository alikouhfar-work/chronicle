import type { ReactNode } from 'react';
import type { TrackedMedia } from '@/features/library';
import type { Credits } from '@/features/credit';
import type { MediaType } from '@/shared/types/media';

export type LibraryDetailsHeaderProps = {
  media: TrackedMedia;
  mediaType: MediaType;
  credits: Credits | null;
  controls?: ReactNode;
  /** The watch group (mark watched + watch history) rendered beside the controls. */
  watchAction?: ReactNode;
  extraActions?: ReactNode;
};
