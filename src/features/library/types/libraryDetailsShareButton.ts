import type { Credits } from '@/features/credit';
import type { TrackedMedia } from '@/features/library/types/trackedMedia';
import type { MediaType } from '@/shared/types/media';

export type LibraryDetailsShareButtonProps = {
  media: TrackedMedia;
  mediaType: MediaType;
  credits: Credits | null;
  /**
   * `control` is the standalone header button (movies); `menu` is a row inside the
   * title's actions menu (TV, where the menu also carries the show-wide watch write).
   */
  variant?: 'control' | 'menu';
};
