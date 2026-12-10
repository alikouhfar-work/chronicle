import 'server-only';

import type { Prisma } from '../../../../generated/prisma/client';
import type {
  CreateRewatchLogData,
  MediaRef,
  RewatchDbClient,
} from '@/features/rewatch/types/rewatchService';
import { buildTrackingTimestamps, deriveShowStatus } from '@/features/media';
import { computeSeasonRewatchCount } from '@/features/rewatch/lib/seasonRewatch';
import type { RewatchMediaType } from '@/features/rewatch/types/rewatch';
import { NotFoundError } from '@/shared/lib/errors';

const EPISODE_CHUNK_SIZE = 500;

const chunk = <T>(items: readonly T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
};

export const createRewatchLogs = async (
  tx: Prisma.TransactionClient,
  logs: CreateRewatchLogData[],
): Promise<void> => {
  for (const logsChunk of chunk(logs, EPISODE_CHUNK_SIZE)) {
    if (logsChunk.length > 0) {
      await tx.rewatchLog.createMany({ data: logsChunk });
    }
  }
};

/**
 * Mark episodes watched without resetting the first-watch timestamp on rows
 * that were already watched. New rows are inserted in bounded chunks.
 */
export const markEpisodesWatched = async (
  tx: Prisma.TransactionClient,
  episodeIds: string[],
  watchedAt: Date,
): Promise<void> => {
  for (const ids of chunk(episodeIds, EPISODE_CHUNK_SIZE)) {
    if (ids.length === 0) continue;

    await tx.episodeTracking.createMany({
      data: ids.map((episodeId) => ({ episodeId, watched: true, watchedAt })),
      skipDuplicates: true,
    });
    await tx.episodeTracking.updateMany({
      where: { episodeId: { in: ids }, watched: false },
      data: { watched: true, watchedAt },
    });
  }
};

export const refreshShowTracking = async (
  tx: Prisma.TransactionClient,
  showId: string,
  userId: string,
  now: Date,
): Promise<void> => {
  const show = await tx.show.findUnique({
    where: { id: showId },
    select: {
      userId: true,
      seasons: {
        where: { seasonNumber: { not: 0 } },
        select: {
          episodes: {
            select: { tracking: { select: { watched: true } } },
          },
        },
      },
    },
  });

  if (!show || show.userId !== userId) {
    throw new NotFoundError(`Show not found: ${showId}`);
  }

  const episodes = show.seasons.flatMap((season) => season.episodes);
  const watchedEpisodes = episodes.filter((episode) => episode.tracking?.watched).length;
  const status = deriveShowStatus(episodes.length, watchedEpisodes);
  const currentTracking = await tx.showTracking.findUnique({
    where: { showId },
    select: { startedAt: true },
  });
  const timestamps = buildTrackingTimestamps(status, currentTracking?.startedAt, now);

  await tx.showTracking.upsert({
    where: { showId },
    create: { showId, status, ...timestamps },
    update: { status, ...timestamps },
  });
};

/**
 * Season rewatch counts are derived, never accumulated: every write that touches
 * episode watches funnels through here so the stored value always matches the
 * rule (all episodes >= 4 watches and at least two >= 5).
 */
export const syncSeasonRewatchCount = async (
  tx: Prisma.TransactionClient,
  seasonId: string,
): Promise<number> => {
  const season = await tx.season.findUnique({
    where: { id: seasonId },
    select: {
      rewatchCount: true,
      episodes: {
        select: { rewatchCount: true, tracking: { select: { watched: true } } },
      },
    },
  });

  if (!season) return 0;

  const next = computeSeasonRewatchCount(
    season.episodes.map((episode) => ({
      watched: episode.tracking?.watched ?? false,
      rewatchCount: episode.rewatchCount,
    })),
  );

  if (next !== season.rewatchCount) {
    await tx.season.update({ where: { id: seasonId }, data: { rewatchCount: next } });
  }

  return next;
};

/**
 * Recomputes every season of a show from one query instead of one round trip per
 * season, then writes the changes grouped by new value. A show rewatch touches
 * all seasons at once, and a ten-season show should not mean ten extra reads.
 */
export const syncShowSeasonRewatchCounts = async (
  tx: Prisma.TransactionClient,
  showId: string,
): Promise<void> => {
  const seasons = await tx.season.findMany({
    where: { showId },
    select: {
      id: true,
      rewatchCount: true,
      episodes: {
        select: { rewatchCount: true, tracking: { select: { watched: true } } },
      },
    },
  });

  const pending = seasons
    .map((season) => ({
      id: season.id,
      next: computeSeasonRewatchCount(
        season.episodes.map((episode) => ({
          watched: episode.tracking?.watched ?? false,
          rewatchCount: episode.rewatchCount,
        })),
      ),
    }))
    .filter((entry) => entry.next !== seasons.find((season) => season.id === entry.id)?.rewatchCount);

  const values = [...new Set(pending.map((entry) => entry.next))];
  for (const value of values) {
    await tx.season.updateMany({
      where: { id: { in: pending.filter((entry) => entry.next === value).map((entry) => entry.id) } },
      data: { rewatchCount: value },
    });
  }
};

export const getOwnedMediaRef = async (
  client: RewatchDbClient,
  userId: string,
  mediaType: RewatchMediaType,
  mediaId: string,
): Promise<MediaRef> => {
  if (mediaType === 'show') {
    const show = await client.show.findUnique({
      where: { id: mediaId },
      select: { userId: true, tmdbId: true, rewatchCount: true },
    });

    if (!show || show.userId !== userId) {
      throw new NotFoundError(`Show not found: ${mediaId}`);
    }

    return { tmdbId: show.tmdbId, rewatchCount: show.rewatchCount };
  }

  if (mediaType === 'movie') {
    const movie = await client.movie.findUnique({
      where: { id: mediaId },
      select: { userId: true, tmdbId: true, rewatchCount: true },
    });

    if (!movie || movie.userId !== userId) {
      throw new NotFoundError(`Movie not found: ${mediaId}`);
    }

    return { tmdbId: movie.tmdbId, rewatchCount: movie.rewatchCount };
  }

  if (mediaType === 'season') {
    const season = await client.season.findUnique({
      where: { id: mediaId },
      select: {
        rewatchCount: true,
        show: { select: { userId: true, tmdbId: true } },
      },
    });

    if (!season || season.show.userId !== userId) {
      throw new NotFoundError(`Season not found: ${mediaId}`);
    }

    return { tmdbId: season.show.tmdbId, rewatchCount: season.rewatchCount };
  }

  const episode = await client.episode.findUnique({
    where: { id: mediaId },
    select: {
      rewatchCount: true,
      season: { select: { show: { select: { userId: true, tmdbId: true } } } },
    },
  });

  if (!episode || episode.season.show.userId !== userId) {
    throw new NotFoundError(`Episode not found: ${mediaId}`);
  }

  return { tmdbId: episode.season.show.tmdbId, rewatchCount: episode.rewatchCount };
};
