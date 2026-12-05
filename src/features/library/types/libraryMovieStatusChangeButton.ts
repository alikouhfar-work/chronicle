import type { MovieTrackingStatus } from '../../../../generated/prisma/enums';
import type { MovieStatusFilter } from '@/features/movie';

export type LibraryMovieStatusChangeButtonProps = {
  movieId: string;
  statusFilter: MovieStatusFilter;
  movieStatus?: MovieTrackingStatus;
};
