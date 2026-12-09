import type { ReactNode } from 'react';
import type { TrackedMedia } from '@/features/library';
import type { Credits } from '@/features/credit';
import type { MediaType } from '@/shared/types/media';

export type LibraryDetailsHeaderProps = {
  media: TrackedMedia;
  mediaType: MediaType;
  credits: Credits | null;
  /** The show-level bulk write, rendered as a row inside the actions menu. */
  bulkAction?: ReactNode;
  extraActions?: ReactNode;
};
