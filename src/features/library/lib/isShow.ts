import type { TrackedMedia } from '@/features/library/types/trackedMedia';
import type { TrackedShow } from '@/features/show';

/** Discriminates a tracked show from a tracked movie by the relation only shows carry. */
export const isShow = (media: TrackedMedia): media is TrackedShow => 'seasons' in media;
