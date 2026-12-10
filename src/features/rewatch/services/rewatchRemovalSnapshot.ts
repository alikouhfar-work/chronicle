import 'server-only';

import type { Prisma } from '../../../../generated/prisma/client';
import {
  REWATCH_UNDO_WINDOW_MS,
  type RemovedLogRow,
  type RemovalPayload,
} from '@/features/rewatch/lib/removalPayload';
import { toDbRewatchMediaType } from '@/features/rewatch/lib/mediaType';
import type { RewatchMediaType } from '@/features/rewatch/types/rewatch';

export const LOG_ROW_SELECT = {
  id: true,
  userId: true,
  mediaType: true,
  mediaId: true,
  rewatchedAt: true,
  groupId: true,
  clientRequestId: true,
  showId: true,
  seasonId: true,
  episodeId: true,
  movieId: true,
} as const;

export type LogRow = Prisma.RewatchLogGetPayload<{ select: typeof LOG_ROW_SELECT }>;

const toIso = (value: Date | null): string | null => (value ? value.toISOString() : null);

/**
 * Records everything an unwatch is about to change — the log rows themselves and
 * every counter/tracking value that moves with them — before it changes it.
 *
 * The removal is the undo unit: replaying it restores those rows and values
 * verbatim, which is why counters cannot drift from a restored history. Kept for
 * `REWATCH_UNDO_WINDOW_MS`; expired rows are dropped opportunistically here and
 * by the maintenance route.
 */
export const captureRemoval = async (
  tx: Prisma.TransactionClient,
  scope: { userId: string; mediaType: RewatchMediaType; mediaId: string; showId?: string },
  logs: LogRow[],
): Promise<string> => {
  const showIds = new Set<string>();
  const seasonIds = new Set<string>();
  const episodeIds = new Set<string>();
  const movieIds = new Set<string>();

  const collect = (set: Set<string>, value: string | null): void => {
    if (value) set.add(value);
  };

  for (const log of logs) {
    collect(showIds, log.showId);
    collect(seasonIds, log.seasonId);
    collect(episodeIds, log.episodeId);
    collect(movieIds, log.movieId);
  }

  if (scope.mediaType === 'show') collect(showIds, scope.showId ?? scope.mediaId);
  if (scope.mediaType === 'season') collect(seasonIds, scope.mediaId);
  if (scope.mediaType === 'episode') collect(episodeIds, scope.mediaId);
  if (scope.mediaType === 'movie') collect(movieIds, scope.mediaId);

  const seasons = await tx.season.findMany({
    where: {
      OR: [{ id: { in: [...seasonIds] } }, { showId: { in: [...showIds] } }],
    },
    select: { id: true, showId: true, rewatchCount: true },
  });

  for (const season of seasons) {
    seasonIds.add(season.id);
    showIds.add(season.showId);
  }

  const [episodes, shows, movies] = await Promise.all([
    tx.episode.findMany({
      where: {
        OR: [{ id: { in: [...episodeIds] } }, { seasonId: { in: [...seasonIds] } }],
      },
      select: {
        id: true,
        rewatchCount: true,
        tracking: { select: { watched: true, watchedAt: true } },
      },
    }),
    tx.show.findMany({
      where: { id: { in: [...showIds] } },
      select: {
        id: true,
        rewatchCount: true,
        tracking: { select: { status: true, startedAt: true, completedAt: true } },
      },
    }),
    tx.movie.findMany({
      where: { id: { in: [...movieIds] } },
      select: {
        id: true,
        rewatchCount: true,
        tracking: { select: { status: true, startedAt: true, completedAt: true } },
      },
    }),
  ]);

  const payload: RemovalPayload = {
    version: 1,
    // What stays behind on this title; the undo refuses if this changed.
    remaining: Math.max(0, (await countTitleLogs(tx, scope)) - logs.length),
    logs: logs.map((log) => ({
      id: log.id,
      userId: log.userId,
      mediaType: log.mediaType.toLowerCase() as RemovedLogRow['mediaType'],
      mediaId: log.mediaId,
      rewatchedAt: log.rewatchedAt.toISOString(),
      groupId: log.groupId,
      clientRequestId: log.clientRequestId,
      showId: log.showId,
      seasonId: log.seasonId,
      episodeId: log.episodeId,
      movieId: log.movieId,
    })),
    episodes: episodes.map((episode) => ({
      id: episode.id,
      rewatchCount: episode.rewatchCount,
      trackingExists: episode.tracking !== null,
      watched: episode.tracking?.watched ?? false,
      watchedAt: toIso(episode.tracking?.watchedAt ?? null),
    })),
    seasons: seasons.map((season) => ({ id: season.id, rewatchCount: season.rewatchCount })),
    shows: shows.map((show) => ({
      id: show.id,
      rewatchCount: show.rewatchCount,
      tracking: show.tracking
        ? {
            status: show.tracking.status,
            startedAt: toIso(show.tracking.startedAt),
            completedAt: toIso(show.tracking.completedAt),
          }
        : null,
    })),
    movies: movies.map((movie) => ({
      id: movie.id,
      rewatchCount: movie.rewatchCount,
      tracking: movie.tracking
        ? {
            status: movie.tracking.status,
            startedAt: toIso(movie.tracking.startedAt),
            completedAt: toIso(movie.tracking.completedAt),
          }
        : null,
    })),
  };

  await tx.rewatchLogRemoval.deleteMany({
    where: {
      userId: scope.userId,
      createdAt: { lt: new Date(Date.now() - REWATCH_UNDO_WINDOW_MS) },
    },
  });

  const removal = await tx.rewatchLogRemoval.create({
    data: {
      userId: scope.userId,
      mediaType: toDbRewatchMediaType(scope.mediaType),
      mediaId: scope.mediaId,
      payload,
    },
    select: { id: true },
  });

  return removal.id;
};

/**
 * Rows a watch removal or its undo is measured against: the film for a movie,
 * the show for anything in a season. Counting them before the delete gives the
 * "left behind" number the undo compares with; counting them at undo time is how
 * a new watch on the same title is detected.
 */
export const countTitleLogs = async (
  client: Prisma.TransactionClient,
  scope: { userId: string; mediaType: RewatchMediaType; mediaId: string; showId?: string },
): Promise<number> => {
  const titleScope: Prisma.RewatchLogWhereInput =
    scope.mediaType === 'movie' ? { movieId: scope.mediaId } : { showId: scope.showId };

  if (scope.mediaType !== 'movie' && !scope.showId) return 0;

  return client.rewatchLog.count({ where: { userId: scope.userId, ...titleScope } });
};

/**
 * Reads the rows a removal is about to delete so they can be snapshotted and
 * then deleted by id — the same rows, in one place, instead of a second query
 * after the parent is gone.
 */
export const readLogsToRemove = async (
  tx: Prisma.TransactionClient,
  where: Prisma.RewatchLogWhereInput,
): Promise<LogRow[]> => tx.rewatchLog.findMany({ where, select: LOG_ROW_SELECT });
