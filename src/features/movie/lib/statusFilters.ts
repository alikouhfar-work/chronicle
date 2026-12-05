import { MovieTrackingStatus } from '../../../../generated/prisma/enums';
import type { MovieStatusFilter } from '@/features/movie/types/movieStatusFilter';

export const movieStatusFilters: MovieStatusFilter[] = [
  { key: MovieTrackingStatus.PLAN_TO_WATCH, title: 'Plan to Watch' },
  {
    key: MovieTrackingStatus.WATCHING,
    title: 'Watching',
  },
  { key: MovieTrackingStatus.COMPLETED, title: 'Completed' },
];
