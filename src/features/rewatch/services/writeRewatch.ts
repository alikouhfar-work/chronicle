import 'server-only';

import { randomUUID } from 'node:crypto';
import { RewatchMediaType as DbRewatchMediaType } from '../../../../generated/prisma/enums';
import { prisma } from '@/infra/db/prisma';
import {
  parseRewatchMediaType,
  toDbRewatchMediaType,
} from '@/features/rewatch/lib/mediaType';
import type {
  RecordRewatchResult,
  RewatchMediaType,
} from '@/features/rewatch/types/rewatch';
import {
  AppError,
  DatabaseError,
  NotFoundError,
  ValidationError,
} from '@/shared/lib/errors';
import { parseDbId } from '@/shared/lib/validate';
import {
  createRewatchLogs,
  getOwnedMediaRef,
  markEpisodesWatched,
  refreshShowTracking,
  syncSeasonRewatchCount,
} from './rewatchWriteSupport';
import {
  recordEpisodeRewatch,
  recordMovieRewatch,
  recordSeasonRewatch,
  recordShowRewatch,
} from './rewatchRecorders';

/**
 * Logs one watch for an episode and, when asked, for the earlier episodes of the
 * same season. The two scopes are the two questions the UI asks:
 *   - `watch` fills a gap: only earlier episodes that are not watched yet, so the
 *     user does not have to tick seven checkboxes to say "I'm on episode eight";
 *   - `rewatch` repeats the viewing: only earlier episodes that were already
 *     watched, so a rewatch of the show is not logged against unseen episodes.
 *
 * Every row lands in one rewatch group whose parent is the clicked episode, so
 * removing that log removes the batch as one undoable unit.
 */
export const recordEpisodeRangeRewatch = async (input: {
  userId: string;
  mediaId: unknown;
  scope: unknown;
}): Promise<RecordRewatchResult & { episodeIds: string[] }> => {
  const mediaId = parseDbId(input.mediaId, 'mediaId');

  if (input.scope !== 'watch' && input.scope !== 'rewatch') {
    throw new ValidationError('scope must be "watch" or "rewatch"');
  }
  const scope = input.scope;

  try {
    return await prisma.$transaction(
      async (tx) => {
        const episode = await tx.episode.findUnique({
          where: { id: mediaId },
          select: {
            id: true,
            episodeNumber: true,
            rewatchCount: true,
            season: {
              select: {
                id: true,
                showId: true,
                show: { select: { userId: true, tmdbId: true } },
              },
            },
          },
        });

        if (!episode || episode.season.show.userId !== input.userId) {
          throw new NotFoundError(`Episode not found: ${mediaId}`);
        }

        const now = new Date();
        const earlier = await tx.episode.findMany({
          where: {
            seasonId: episode.season.id,
            episodeNumber: { lt: episode.episodeNumber },
            airDate: { not: null, lte: now },
          },
          select: { id: true, tracking: { select: { watched: true } } },
          orderBy: { episodeNumber: 'asc' },
        });

        const earlierIds = earlier
          .filter((row) =>
            scope === 'watch' ? !row.tracking?.watched : row.tracking?.watched === true,
          )
          .map((row) => row.id);

        const groupId = randomUUID();
        await tx.rewatchLog.create({
          data: {
            id: groupId,
            groupId,
            userId: input.userId,
            mediaType: DbRewatchMediaType.EPISODE,
            mediaId: episode.id,
            rewatchedAt: now,
            showId: episode.season.showId,
            seasonId: episode.season.id,
            episodeId: episode.id,
          },
        });

        await createRewatchLogs(
          tx,
          earlierIds.map((episodeId) => ({
            userId: input.userId,
            mediaType: DbRewatchMediaType.EPISODE,
            mediaId: episodeId,
            rewatchedAt: now,
            groupId,
            showId: episode.season.showId,
            seasonId: episode.season.id,
            episodeId,
          })),
        );

        const targetIds = [episode.id, ...earlierIds];
        await tx.episode.updateMany({
          where: { id: { in: targetIds } },
          data: { rewatchCount: { increment: 1 } },
        });
        await markEpisodesWatched(tx, targetIds, now);
        await syncSeasonRewatchCount(tx, episode.season.id);
        await refreshShowTracking(tx, episode.season.showId, input.userId, now);

        return {
          mediaType: 'episode' as const,
          mediaId: episode.id,
          tmdbId: episode.season.show.tmdbId,
          rewatchCount: episode.rewatchCount + 1,
          logId: groupId,
          rewatchedAt: now,
          episodeIds: targetIds,
        };
      },
      { timeout: 30_000, maxWait: 10_000 },
    );
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new DatabaseError(`Failed to record the watch range for "${mediaId}"`, { cause: error });
  }
};

const MAX_REQUEST_ID_LENGTH = 64;

const parseClientRequestId = (value: unknown): string | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string' || value.length > MAX_REQUEST_ID_LENGTH) {
    throw new ValidationError('clientRequestId must be a string of at most 64 characters');
  }
  return value;
};

export const recordRewatch = async (input: {
  userId: string;
  mediaType: unknown;
  mediaId: unknown;
  rewatchedAt?: unknown;
  clientRequestId?: unknown;
}): Promise<RecordRewatchResult> => {
  const mediaType = parseRewatchMediaType(input.mediaType);
  const mediaId = parseDbId(input.mediaId, 'mediaId');
  const rewatchedAt =
    input.rewatchedAt instanceof Date
      ? input.rewatchedAt
      : input.rewatchedAt === undefined
        ? new Date()
        : new Date(String(input.rewatchedAt));

  if (Number.isNaN(rewatchedAt.getTime())) {
    throw new ValidationError('rewatched_at must be a valid date');
  }

  const dbMediaType = toDbRewatchMediaType(mediaType);
  const clientRequestId = parseClientRequestId(input.clientRequestId);

  const replay = async (): Promise<RecordRewatchResult | null> => {
    if (!clientRequestId) return null;

    const existing = await prisma.rewatchLog.findUnique({
      where: { userId_clientRequestId: { userId: input.userId, clientRequestId } },
      select: { id: true, mediaId: true, rewatchedAt: true },
    });
    if (!existing) return null;

    if (existing.mediaId !== mediaId) {
      throw new ValidationError('clientRequestId was already used for a different watch');
    }

    const target = await getOwnedMediaRef(prisma, input.userId, mediaType, mediaId);
    return {
      mediaType,
      mediaId,
      tmdbId: target.tmdbId,
      rewatchCount: target.rewatchCount,
      logId: existing.id,
      rewatchedAt: existing.rewatchedAt,
    };
  };

  // A retry (timeout, double submit, second tab) must not log a second watch.
  const replayed = await replay();
  if (replayed) return replayed;

  try {
    return await prisma.$transaction(
      async (tx) => {
        switch (mediaType) {
          case 'episode':
            return recordEpisodeRewatch(
              tx,
              input.userId,
              mediaId,
              rewatchedAt,
              dbMediaType,
              clientRequestId,
            );
          case 'season':
            return recordSeasonRewatch(
              tx,
              input.userId,
              mediaId,
              rewatchedAt,
              dbMediaType,
              clientRequestId,
            );
          case 'show':
            return recordShowRewatch(
              tx,
              input.userId,
              mediaId,
              rewatchedAt,
              dbMediaType,
              clientRequestId,
            );
          case 'movie':
            return recordMovieRewatch(
              tx,
              input.userId,
              mediaId,
              rewatchedAt,
              dbMediaType,
              clientRequestId,
            );
        }
      },
      { timeout: 30_000, maxWait: 10_000 },
    );
  } catch (error) {
    if (error instanceof AppError) throw error;

    // Two concurrent requests with one key: the loser re-reads the winner.
    const concurrent = await replay().catch(() => null);
    if (concurrent) return concurrent;

    throw new DatabaseError(
      `Failed to record a watch for ${mediaType} "${mediaId}"`,
      { cause: error },
    );
  }
};

/**
 * Move one logged watch to a different date. Counts are unaffected — the season
 * rule looks at how many watches happened, not when — so nothing is recomputed;
 * only the history ordering changes.
 */
export const updateRewatchLog = async (input: {
  userId: string;
  logId: unknown;
  rewatchedAt: unknown;
}): Promise<{
  logId: string;
  rewatchedAt: Date;
  mediaType: RewatchMediaType;
  tmdbId: number | null;
}> => {
  const logId = parseDbId(input.logId, 'logId');
  const rewatchedAt =
    input.rewatchedAt instanceof Date ? input.rewatchedAt : new Date(String(input.rewatchedAt));

  if (Number.isNaN(rewatchedAt.getTime())) {
    throw new ValidationError('rewatched_at must be a valid date');
  }

  try {
    const log = await prisma.rewatchLog.findUnique({
      where: { id: logId },
      select: { id: true, userId: true, mediaType: true, mediaId: true },
    });

    // Scoped by owner: another account's log id must look missing, not forbidden.
    if (!log || log.userId !== input.userId) {
      throw new NotFoundError(`Watch log not found: ${logId}`);
    }

    const mediaType = parseRewatchMediaType(String(log.mediaType).toLowerCase());
    const target = await getOwnedMediaRef(prisma, input.userId, mediaType, log.mediaId);

    const updated = await prisma.rewatchLog.update({
      where: { id: logId },
      data: { rewatchedAt },
      select: { rewatchedAt: true },
    });

    return { logId, rewatchedAt: updated.rewatchedAt, mediaType, tmdbId: target.tmdbId };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new DatabaseError(`Failed to update watch log "${logId}"`, { cause: error });
  }
};
