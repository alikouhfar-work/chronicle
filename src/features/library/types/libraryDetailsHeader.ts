import type { ReactNode } from 'react';
import type { TrackedMedia } from '@/features/library';
import type { Credits } from '@/features/discovery';
import type { MediaType } from '@/shared/types/media';

export type LibraryDetailsHeaderProps = {
  media: TrackedMedia;
  mediaType: MediaType;
  credits: Credits | null;
  controls?: ReactNode;
  extraActions?: ReactNode;
};
