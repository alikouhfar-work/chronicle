import type { MovieTrackingStatus } from '../../../../generated/prisma/enums';

export type LibraryMovieStatusChangeButtonProps = {
  movieId: string;
  movieStatus?: MovieTrackingStatus;
};
