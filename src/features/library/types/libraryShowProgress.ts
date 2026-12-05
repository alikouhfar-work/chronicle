import type { Season } from '@/features/episode-season';
import type { ShowLifecycle } from '@/features/show';

export type LibraryShowProgressProps = {
  seasons: Season[];
  lifecycle: ShowLifecycle | null;
  trackingStatus?: string;
};
