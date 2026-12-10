import type { ReactNode } from 'react';
import type { TrackedMedia } from '@/features/library';
import type { Credits } from '@/features/credit';
import type { MediaType } from '@/shared/types/media';

export type LibraryDetailsHeaderProps = {
  media: TrackedMedia;
  mediaType: MediaType;
  credits: Credits | null;
  /**
   * The show-level bulk write, drawn as a row inside the title's actions menu.
   * Absent once the show is watched, which is also what tells the header that TV
   * has no second action to put in a menu.
   */
  bulkAction?: ReactNode;
  extraActions?: ReactNode;
};
