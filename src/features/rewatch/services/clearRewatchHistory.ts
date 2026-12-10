import 'server-only';

import { RewatchMediaType as DbRewatchMediaType } from '../../../../generated/prisma/enums';
import { prisma } from '@/infra/db/prisma';
import type { RemoveRewatchResult } from '@/features/rewatch/types/rewatch';
import { AppError, DatabaseError, NotFoundError } from '@/shared/lib/errors';
import { parseDbId } from '@/shared/lib/validate';
import { refreshShowTracking, syncSeasonRewatchCount } from './rewatchWriteSupport';
import { captureRemoval, readLogsToRemove } from './rewatchRemovalSnapshot';

/**
 * Clear every watch recorded for a single episode: removes its rewatch logs,
 * resets the rewatch counter, and returns the episode to the unwatched state
 * while preserving any rating/notes stored on the tracking row.
 */
export const clearEpisodeWatchHistory = async (input: {
  userId: string;
  mediaId: unknown;
}): Promise<RemoveRewatchResult> => {
  const mediaId = parseDbId(input.mediaId, 'mediaId');

  try {
    const episode = await prisma.episode.findUnique({
      where: { id: mediaId },
      select: {
        id: true,
        seasonId: true,
        season: {
          select: {
            showId: true,
            show: { select: { userId: true, tmdbId: true } },
          },
        },
      },
    });

    if (!episode || episode.season.show.userId !== input.userId) {
      throw new NotFoundError(`Episode not found: ${mediaId}`);
    }

    let removedLogs = 0;
    let undoToken = '';
    await prisma.$transaction(async (tx) => {
      const rows = await readLogsToRemove(tx, {
        userId: input.userId,
        mediaType: DbRewatchMediaType.EPISODE,
        mediaId: episode.id,
      });
      undoToken = await captureRemoval(
        tx,
        {
          userId: input.userId,
          mediaType: 'episode',
          mediaId: episode.id,
          showId: episode.season.showId,
        },
        rows,
      );
      await tx.rewatchLog.deleteMany({ where: { id: { in: rows.map((row) => row.id) } } });
      removedLogs = rows.length;

      await tx.episode.update({
        where: { id: episode.id },
        data: { rewatchCount: 0 },
      });

      await tx.episodeTracking.updateMany({
        where: { episodeId: episode.id },
        data: { watched: false, watchedAt: null },
      });

      await syncSeasonRewatchCount(tx, episode.seasonId);
      await refreshShowTracking(tx, episode.season.showId, input.userId, new Date());
    });

    return {
      mediaType: 'episode',
      mediaId: episode.id,
      tmdbId: episode.season.show.tmdbId,
      rewatchCount: 0,
      removedLogs,
      undoToken,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new DatabaseError(`Failed to clear watch history for episode "${mediaId}"`, {
      cause: error,
    });
  }
};

/**
 * Clear every watch recorded for a movie: drops its logs and resets the
 * counter. A completed movie falls back to "plan to watch" (timestamps
 * cleared) while the tracking row survives, so the rating is preserved.
 */
export const clearMovieWatchHistory = async (input: {
  userId: string;
  mediaId: unknown;
}): Promise<RemoveRewatchResult> => {
  const mediaId = parseDbId(input.mediaId, 'mediaId');

  try {
    const movie = await prisma.movie.findUnique({
      where: { id: mediaId },
      select: { id: true, tmdbId: true, userId: true, tracking: { select: { status: true } } },
    });

    if (!movie || movie.userId !== input.userId) {
      throw new NotFoundError(`Movie not found: ${mediaId}`);
    }

    let removedLogs = 0;
    let undoToken = '';
    await prisma.$transaction(async (tx) => {
      const rows = await readLogsToRemove(tx, {
        userId: input.userId,
        mediaType: DbRewatchMediaType.MOVIE,
        mediaId: movie.id,
      });
      undoToken = await captureRemoval(
        tx,
        { userId: input.userId, mediaType: 'movie', mediaId: movie.id },
        rows,
      );
      await tx.rewatchLog.deleteMany({ where: { id: { in: rows.map((row) => row.id) } } });
      removedLogs = rows.length;

      await tx.movie.update({ where: { id: movie.id }, data: { rewatchCount: 0 } });

      if (movie.tracking?.status === 'COMPLETED') {
        await tx.movieTracking.update({
          where: { movieId: movie.id },
          data: {
            status: 'PLAN_TO_WATCH',
            startedAt: null,
            completedAt: null,
          },
        });
      }
    });

    return {
      mediaType: 'movie',
      mediaId: movie.id,
      tmdbId: movie.tmdbId,
      rewatchCount: 0,
      removedLogs,
      undoToken,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new DatabaseError(`Failed to clear watch history for movie "${mediaId}"`, {
      cause: error,
    });
  }
};

/**
 * Clear every watch recorded for a season: removes the season's rewatch logs
 * (and the per-episode logs it cascaded), resets the counters, and clears the
 * watched flags. Tracking rows survive so ratings are never lost. The season
 * counter is derived from its episodes, so it follows the Task 13 rule.
 */
export const clearSeasonWatchHistory = async (input: {
  userId: string;
  mediaId: unknown;
}): Promise<RemoveRewatchResult> => {
  const mediaId = parseDbId(input.mediaId, 'mediaId');

  try {
    const season = await prisma.season.findUnique({
      where: { id: mediaId },
      select: {
        id: true,
        showId: true,
        show: { select: { userId: true, tmdbId: true } },
        episodes: { select: { id: true } },
      },
    });

    if (!season || season.show.userId !== input.userId) {
      throw new NotFoundError(`Season not found: ${mediaId}`);
    }

    const episodeIds = season.episodes.map((episode) => episode.id);

    let removedLogs = 0;
    let undoToken = '';
    await prisma.$transaction(async (tx) => {
      const rows = await readLogsToRemove(tx, {
        userId: input.userId,
        OR: [
          { mediaType: DbRewatchMediaType.SEASON, mediaId: season.id },
          {
            mediaType: DbRewatchMediaType.EPISODE,
            seasonId: season.id,
          },
        ],
      });
      undoToken = await captureRemoval(
        tx,
        {
          userId: input.userId,
          mediaType: 'season',
          mediaId: season.id,
          showId: season.showId,
        },
        rows,
      );
      await tx.rewatchLog.deleteMany({ where: { id: { in: rows.map((row) => row.id) } } });
      removedLogs = rows.length;

      await tx.season.update({ where: { id: season.id }, data: { rewatchCount: 0 } });

      if (episodeIds.length > 0) {
        await tx.episode.updateMany({
          where: { id: { in: episodeIds } },
          data: { rewatchCount: 0 },
        });
        await tx.episodeTracking.updateMany({
          where: { episodeId: { in: episodeIds } },
          data: { watched: false, watchedAt: null },
        });
      }

      await refreshShowTracking(tx, season.showId, input.userId, new Date());
    });

    return {
      mediaType: 'season',
      mediaId: season.id,
      tmdbId: season.show.tmdbId,
      rewatchCount: 0,
      removedLogs,
      undoToken,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new DatabaseError(`Failed to clear watch history for season "${mediaId}"`, {
      cause: error,
    });
  }
};

/**
 * Clear every watch recorded for a show: all show/season/episode logs, all
 * counters, and the watched flags. Tracking rows survive (ratings stay).
 */
export const clearShowWatchHistory = async (input: {
  userId: string;
  mediaId: unknown;
}): Promise<RemoveRewatchResult> => {
  const mediaId = parseDbId(input.mediaId, 'mediaId');

  try {
    const show = await prisma.show.findUnique({
      where: { id: mediaId },
      select: { id: true, tmdbId: true, userId: true },
    });

    if (!show || show.userId !== input.userId) {
      throw new NotFoundError(`Show not found: ${mediaId}`);
    }

    let removedLogs = 0;
    let undoToken = '';
    await prisma.$transaction(async (tx) => {
      const rows = await readLogsToRemove(tx, {
        userId: input.userId,
        showId: show.id,
        mediaType: {
          in: [DbRewatchMediaType.SHOW, DbRewatchMediaType.SEASON, DbRewatchMediaType.EPISODE],
        },
      });
      undoToken = await captureRemoval(
        tx,
        { userId: input.userId, mediaType: 'show', mediaId: show.id, showId: show.id },
        rows,
      );
      await tx.rewatchLog.deleteMany({ where: { id: { in: rows.map((row) => row.id) } } });
      removedLogs = rows.length;

      await tx.show.update({ where: { id: show.id }, data: { rewatchCount: 0 } });
      await tx.season.updateMany({
        where: { showId: show.id },
        data: { rewatchCount: 0 },
      });
      await tx.episode.updateMany({
        where: { season: { showId: show.id } },
        data: { rewatchCount: 0 },
      });
      await tx.episodeTracking.updateMany({
        where: { episode: { season: { showId: show.id } } },
        data: { watched: false, watchedAt: null },
      });
      await tx.showTracking.upsert({
        where: { showId: show.id },
        create: { showId: show.id, status: 'PLAN_TO_WATCH', startedAt: null, completedAt: null },
        update: { status: 'PLAN_TO_WATCH', startedAt: null, completedAt: null },
      });
    });

    return {
      mediaType: 'show',
      mediaId: show.id,
      tmdbId: show.tmdbId,
      rewatchCount: 0,
      removedLogs,
      undoToken,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new DatabaseError(`Failed to clear watch history for show "${mediaId}"`, {
      cause: error,
    });
  }
};
