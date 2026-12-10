import 'server-only';

import type { Prisma } from '../../../../generated/prisma/client';
import { prisma } from '@/infra/db/prisma';
import type { RemoveRewatchResult, RewatchMediaType } from '@/features/rewatch/types/rewatch';
import { AppError, DatabaseError, NotFoundError } from '@/shared/lib/errors';
import { parseDbId } from '@/shared/lib/validate';
import {
  getOwnedMediaRef,
  refreshShowTracking,
  syncSeasonRewatchCount,
  syncShowSeasonRewatchCounts,
} from './rewatchWriteSupport';
import { captureRemoval, readLogsToRemove } from './rewatchRemovalSnapshot';

export const removeRewatchLog = async (input: {
  userId: string;
  logId: unknown;
}): Promise<RemoveRewatchResult> => {
  const logId = parseDbId(input.logId, 'logId');

  try {
    const log = await prisma.rewatchLog.findUnique({
      where: { id: logId },
      select: {
        id: true,
        userId: true,
        mediaType: true,
        mediaId: true,
        rewatchedAt: true,
        groupId: true,
        showId: true,
      },
    });

    if (!log || log.userId !== input.userId) {
      throw new NotFoundError(`Watch log not found: ${logId}`);
    }

    const mediaType = log.mediaType.toLowerCase() as RewatchMediaType;
    const target = await getOwnedMediaRef(
      prisma,
      input.userId,
      mediaType,
      log.mediaId,
    );

    // Only a batch parent owns a cascade. A season row inside a show batch is a
    // child: deleting it removes that row, never the whole show rewatch.
    const isBatchParent = log.groupId === log.id;
    const removalScope: Prisma.RewatchLogWhereInput = isBatchParent
      ? { userId: input.userId, groupId: log.groupId }
      : { id: log.id };

    let removedLogs = 0;
    let undoToken = '';

    const rewatchCount = await prisma.$transaction(async (tx) => {
      const rows = await readLogsToRemove(tx, removalScope);
      // Snapshot rows and counters before they move: this removal is the undo
      // unit, so it has to describe the state this transaction destroys.
      undoToken = await captureRemoval(
        tx,
        {
          userId: input.userId,
          mediaType,
          mediaId: log.mediaId,
          showId: log.showId ?? undefined,
        },
        rows,
      );
      await tx.rewatchLog.deleteMany({ where: { id: { in: rows.map((row) => row.id) } } });
      removedLogs = rows.length;

      // Episode counters move for every cascaded child, not the parent alone.
      const cascadedEpisodeIds = rows
        .map((row) => row.episodeId)
        .filter((episodeId): episodeId is string => episodeId !== null && episodeId !== log.mediaId);

      if (mediaType === 'episode') {
        const episode = await tx.episode.findUnique({
          where: { id: log.mediaId },
          select: {
            rewatchCount: true,
            seasonId: true,
            season: { select: { showId: true } },
          },
        });

        if (episode) {
          const nextCount = Math.max(0, episode.rewatchCount - 1);

          if (nextCount !== episode.rewatchCount) {
            await tx.episode.update({
              where: { id: log.mediaId },
              data: { rewatchCount: nextCount },
            });
          }

          // Removing the last watch also clears the watched state. Keep the
          // tracking row so any rating survives.
          if (nextCount === 0) {
            await tx.episodeTracking.updateMany({
              where: { episodeId: log.mediaId },
              data: { watched: false, watchedAt: null },
            });
          }

          await syncSeasonRewatchCount(tx, episode.seasonId);
          await refreshShowTracking(tx, episode.season.showId, input.userId, new Date());
        }

        const row = await tx.episode.findUnique({
          where: { id: log.mediaId },
          select: { rewatchCount: true },
        });
        return row?.rewatchCount ?? 0;
      }

      if (mediaType === 'season') {
        // Drop exactly this batch: every row that shares the group id. Timestamps
        // are history, not identity — two batches can share one.
        if (cascadedEpisodeIds.length > 0) {
          await tx.episode.updateMany({
            where: { id: { in: cascadedEpisodeIds }, rewatchCount: { gt: 0 } },
            data: { rewatchCount: { decrement: 1 } },
          });
        }

        const season = await tx.season.findUnique({
          where: { id: log.mediaId },
          select: { showId: true },
        });
        const derived = await syncSeasonRewatchCount(tx, log.mediaId);
        if (season) {
          await refreshShowTracking(tx, season.showId, input.userId, new Date());
        }
        return derived;
      }

      if (mediaType === 'show') {
        // Same idea one level up: season and episode logs of this batch.
        if (cascadedEpisodeIds.length > 0) {
          await tx.episode.updateMany({
            where: { id: { in: cascadedEpisodeIds }, rewatchCount: { gt: 0 } },
            data: { rewatchCount: { decrement: 1 } },
          });
        }

        await syncShowSeasonRewatchCounts(tx, log.mediaId);

        await tx.show.updateMany({
          where: { id: log.mediaId, rewatchCount: { gt: 0 } },
          data: { rewatchCount: { decrement: 1 } },
        });
        await refreshShowTracking(tx, log.mediaId, input.userId, new Date());

        const row = await tx.show.findUnique({
          where: { id: log.mediaId },
          select: { rewatchCount: true },
        });
        return row?.rewatchCount ?? 0;
      }

      await tx.movie.updateMany({
        where: { id: log.mediaId, rewatchCount: { gt: 0 } },
        data: { rewatchCount: { decrement: 1 } },
      });
      const movie = await tx.movie.findUnique({
        where: { id: log.mediaId },
        select: { rewatchCount: true },
      });
      return movie?.rewatchCount ?? 0;
    });

    return {
      mediaType,
      mediaId: log.mediaId,
      tmdbId: target.tmdbId,
      // Authoritative post-delete value, not `previous - 1`: season counts are
      // derived from episodes and can move by more than one.
      rewatchCount,
      removedLogs,
      undoToken,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new DatabaseError(`Failed to remove watch log "${logId}"`, { cause: error });
  }
};
