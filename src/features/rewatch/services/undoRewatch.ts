import 'server-only';

import type {
  MovieTrackingStatus,
  ShowTrackingStatus,
} from '../../../../generated/prisma/enums';
import { prisma } from '@/infra/db/prisma';
import {
  isWithinUndoWindow,
  parseRemovalPayload,
  REWATCH_UNDO_WINDOW_MS,
} from '@/features/rewatch/lib/removalPayload';
import {
  parseRewatchMediaType,
  toDbRewatchMediaType,
} from '@/features/rewatch/lib/mediaType';
import type {
  RestoreRemovalResult,
  RewatchMediaType,
} from '@/features/rewatch/types/rewatch';
import {
  AppError,
  DatabaseError,
  NotFoundError,
  ValidationError,
} from '@/shared/lib/errors';
import { parseDbId } from '@/shared/lib/validate';
import { getOwnedMediaRef } from './rewatchWriteSupport';
import { countTitleLogs } from './rewatchRemovalSnapshot';

/**
 * Restores a watch removal recorded by any of the delete paths, replaying the
 * snapshot it stored: the log rows come back with their original ids and group
 * ids, and every counter/tracking value returns to the number it held before the
 * unwatch. That is why the undo is byte-for-byte instead of a best-effort
 * re-derivation.
 *
 * Refuses when new watches were logged for the same target since the removal —
 * replaying the snapshot would then overwrite work the user did afterwards —
 * and when the window has passed.
 */
export const restoreWatchRemoval = async (input: {
  userId: string;
  removalId: unknown;
}): Promise<RestoreRemovalResult> => {
  const removalId = parseDbId(input.removalId, 'removalId');

  try {
    const removal = await prisma.rewatchLogRemoval.findUnique({
      where: { id: removalId },
      select: {
        id: true,
        userId: true,
        mediaType: true,
        mediaId: true,
        payload: true,
        createdAt: true,
      },
    });

    // Scoped by owner: another account's removal id must look missing.
    if (!removal || removal.userId !== input.userId) {
      throw new NotFoundError(`Watch removal not found: ${removalId}`);
    }

    if (!isWithinUndoWindow(removal.createdAt)) {
      throw new ValidationError(
        'The 10-minute undo window for this watch removal has passed.',
      );
    }

    const payload = parseRemovalPayload(removal.payload);
    const mediaType = parseRewatchMediaType(String(removal.mediaType).toLowerCase());
    const target = await getOwnedMediaRef(prisma, input.userId, mediaType, removal.mediaId);

    const rewatchCount = await prisma.$transaction(async (tx) => {
      // The undo replays counters and tracking values verbatim, so it is only
      // safe while nothing else changed on this title: if the user logged a
      // watch anywhere on the same show (or film) afterwards, the snapshot is
      // stale and restoring it would overwrite that watch.
      const current = await countTitleLogs(tx, {
        userId: input.userId,
        mediaType,
        mediaId: removal.mediaId,
        showId: payload.shows[0]?.id ?? payload.logs[0]?.showId ?? undefined,
      });

      if (current !== payload.remaining) {
        throw new ValidationError(
          'New watches were logged for this title after the unwatch, so it can no longer be undone.',
        );
      }

      await tx.rewatchLog.createMany({
        data: payload.logs.map((log) => ({
          id: log.id,
          userId: log.userId,
          mediaType: toDbRewatchMediaType(log.mediaType as RewatchMediaType),
          mediaId: log.mediaId,
          rewatchedAt: new Date(log.rewatchedAt),
          groupId: log.groupId,
          clientRequestId: log.clientRequestId,
          showId: log.showId,
          seasonId: log.seasonId,
          episodeId: log.episodeId,
          movieId: log.movieId,
        })),
        skipDuplicates: true,
      });

      for (const episode of payload.episodes) {
        await tx.episode.update({
          where: { id: episode.id },
          data: { rewatchCount: episode.rewatchCount },
        });

        if (episode.trackingExists) {
          await tx.episodeTracking.updateMany({
            where: { episodeId: episode.id },
            data: {
              watched: episode.watched,
              watchedAt: episode.watchedAt ? new Date(episode.watchedAt) : null,
            },
          });
        }
      }

      for (const season of payload.seasons) {
        await tx.season.update({
          where: { id: season.id },
          data: { rewatchCount: season.rewatchCount },
        });
      }

      for (const show of payload.shows) {
        await tx.show.update({
          where: { id: show.id },
          data: { rewatchCount: show.rewatchCount },
        });

        if (show.tracking) {
          const { status, startedAt, completedAt } = show.tracking;
          await tx.showTracking.upsert({
            where: { showId: show.id },
            create: {
              showId: show.id,
              status: status as ShowTrackingStatus,
              startedAt: startedAt ? new Date(startedAt) : null,
              completedAt: completedAt ? new Date(completedAt) : null,
            },
            update: {
              status: status as ShowTrackingStatus,
              startedAt: startedAt ? new Date(startedAt) : null,
              completedAt: completedAt ? new Date(completedAt) : null,
            },
          });
        } else {
          // The unwatch created this row; before it there was none.
          await tx.showTracking.deleteMany({ where: { showId: show.id } });
        }
      }

      for (const movie of payload.movies) {
        await tx.movie.update({
          where: { id: movie.id },
          data: { rewatchCount: movie.rewatchCount },
        });

        if (movie.tracking) {
          const { status, startedAt, completedAt } = movie.tracking;
          await tx.movieTracking.updateMany({
            where: { movieId: movie.id },
            data: {
              status: status as MovieTrackingStatus,
              startedAt: startedAt ? new Date(startedAt) : null,
              completedAt: completedAt ? new Date(completedAt) : null,
            },
          });
        }
      }

      // Single use: replaying the same snapshot twice would duplicate rows.
      await tx.rewatchLogRemoval.delete({ where: { id: removal.id } });

      const restored = await getOwnedMediaRef(tx, input.userId, mediaType, removal.mediaId);
      return restored.rewatchCount;
    });

    return { mediaType, mediaId: removal.mediaId, tmdbId: target.tmdbId, rewatchCount };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new DatabaseError(`Failed to restore watch removal "${removalId}"`, { cause: error });
  }
};

/**
 * Drops removal snapshots whose undo window has passed. Called by the
 * maintenance route and opportunistically on every new removal, so the table
 * stays the size of one undo window instead of the app's whole history.
 */
export const purgeExpiredRemovals = async (options: { userId?: string } = {}): Promise<number> => {
  try {
    const { count } = await prisma.rewatchLogRemoval.deleteMany({
      where: {
        createdAt: { lt: new Date(Date.now() - REWATCH_UNDO_WINDOW_MS) },
        ...(options.userId ? { userId: options.userId } : {}),
      },
    });

    return count;
  } catch (error) {
    throw new DatabaseError('Failed to purge expired watch removals', { cause: error });
  }
};
