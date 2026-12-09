import type { ReactNode } from 'react';
import type { TrackedMedia } from '@/features/library';
import type { Credits } from '@/features/credit';
import type { MediaType } from '@/shared/types/media';

export type LibraryDetailsHeaderProps = {
  media: TrackedMedia;
  mediaType: MediaType;
  credits: Credits | null;
  /**
   * The watch group (watch history), drawn on the tracking label row: the two
   * derived states (Watching/Completed) come from it, and the state set needs the
   * panel's full width to stay on one line.
   */
  watchAction?: ReactNode;
  /** The show-level bulk write, rendered as a row inside the actions menu. */
  bulkAction?: ReactNode;
  extraActions?: ReactNode;
};
