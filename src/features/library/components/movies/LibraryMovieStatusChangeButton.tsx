'use client';

import type { LibraryMovieStatusChangeButtonProps } from '@/features/library/types/libraryMovieStatusChangeButton';
import { movieStatusFilters } from '@/features/movie';
import { updateMovieTrackingStatus } from '@/features/movie';
import type { MovieTrackingStatus } from '../../../../../generated/prisma/enums';
import { LibraryStatusChangeButton } from '@/features/library/components/LibraryStatusChangeButton';

/** Every movie state is chosen by hand: watching a film does not derive one. */
export const LibraryMovieStatusChangeButton = ({
  movieId,
  movieStatus,
}: LibraryMovieStatusChangeButtonProps) => (
  <LibraryStatusChangeButton
    entityId={movieId}
    entityLabel="Movie"
    currentStatus={movieStatus}
    statusFilters={movieStatusFilters}
    updateStatus={(id, key) => updateMovieTrackingStatus(id, key as MovieTrackingStatus)}
  />
);
