'use client';

import type { LibraryMovieStatusChangeButtonProps } from '@/features/library/types/libraryMovieStatusChangeButton';
import { updateMovieTrackingStatus } from '@/features/movie';
import type { MovieTrackingStatus } from '../../../../../generated/prisma/enums';
import { LibraryStatusChangeButton } from '@/features/library/components/LibraryStatusChangeButton';

export const LibraryMovieStatusChangeButton = ({
  movieId,
  movieStatus,
  statusFilter,
}: LibraryMovieStatusChangeButtonProps) => {
  return (
    <LibraryStatusChangeButton
      entityId={movieId}
      entityLabel="Movie"
      currentStatus={movieStatus}
      statusFilter={statusFilter}
      updateStatus={(id, key) =>
        updateMovieTrackingStatus(id, key as MovieTrackingStatus)
      }
    />
  );
};
