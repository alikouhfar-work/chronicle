import type { AddMediaParams } from '@/features/library/types/addMedia';
import type { AddMovieResult } from '@/features/movie';
import type { AddShowResult } from '@/features/show';
import { addShow } from '@/features/show/server';
import { addMovie } from '@/features/movie/server';
import { MovieTrackingStatus, ShowTrackingStatus } from '../../../../generated/prisma/enums';
import { ValidationError } from '@/shared/lib/errors';

export const addMediaToLibrary = async ({
  tmdbId,
  mediaType,
  trackingStatus,
}: AddMediaParams): Promise<AddShowResult | AddMovieResult> => {
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
    throw new ValidationError(`tmdbId must be a positive integer, got "${tmdbId}"`);
  }

  switch (mediaType) {
    case 'tv':
      if (
        trackingStatus !== undefined &&
        !Object.values(ShowTrackingStatus).includes(trackingStatus)
      ) {
        throw new ValidationError(`Invalid show tracking status: ${trackingStatus}`);
      }
      return addShow(tmdbId, trackingStatus);

    case 'movie':
      if (
        trackingStatus !== undefined &&
        !Object.values(MovieTrackingStatus).includes(trackingStatus)
      ) {
        throw new ValidationError(`Invalid movie tracking status: ${trackingStatus}`);
      }
      return addMovie(tmdbId, trackingStatus);

    default:
      throw new ValidationError(`Unsupported media type: ${mediaType}`);
  }
};
