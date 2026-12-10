import 'server-only';

import { randomUUID } from 'node:crypto';
import type { Prisma } from '../../../../generated/prisma/client';
import { RewatchMediaType as DbRewatchMediaType } from '../../../../generated/prisma/enums';
import type { CreateRewatchLogData } from '@/features/rewatch/types/rewatchService';
import { buildTrackingTimestamps } from '@/features/media';
import type { RecordRewatchResult } from '@/features/rewatch/types/rewatch';
import { NotFoundError } from '@/shared/lib/errors';
import {
  createRewatchLogs,
  markEpisodesWatched,
  refreshShowTracking,
  syncSeasonRewatchCount,
  syncShowSeasonRewatchCounts,
} from './rewatchWriteSupport';

export const recordEpisodeRewatch = async (
  tx: Prisma.TransactionClient,
  userId: string,
  mediaId: string,
  rewatchedAt: Date,
  dbMediaType: DbRewatchMediaType,
  clientRequestId?: string,
): Promise<RecordRewatchResult> => {
  const episode = await tx.episode.findUnique({
    where: { id: mediaId },
    select: {
      id: true,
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

  if (!episode || episode.season.show.userId !== userId) {
    throw new NotFoundError(`Episode not found: ${mediaId}`);
  }

  // A standalone watch is its own cascade group of one.
  const groupId = randomUUID();
  const log = await tx.rewatchLog.create({
    data: {
      id: groupId,
      groupId,
      clientRequestId,
      userId,
      mediaType: dbMediaType,
      mediaId: episode.id,
      rewatchedAt,
      showId: episode.season.showId,
      seasonId: episode.season.id,
      episodeId: episode.id,
    },
    select: { id: true },
  });

  await tx.episode.update({
    where: { id: episode.id },
    data: { rewatchCount: { increment: 1 } },
  });
  await markEpisodesWatched(tx, [episode.id], rewatchedAt);
  await syncSeasonRewatchCount(tx, episode.season.id);
  await refreshShowTracking(tx, episode.season.showId, userId, rewatchedAt);

  return {
    mediaType: 'episode',
    mediaId: episode.id,
    tmdbId: episode.season.show.tmdbId,
    rewatchCount: episode.rewatchCount + 1,
    logId: log.id,
    rewatchedAt,
  };
};

export const recordSeasonRewatch = async (
  tx: Prisma.TransactionClient,
  userId: string,
  mediaId: string,
  rewatchedAt: Date,
  dbMediaType: DbRewatchMediaType,
  clientRequestId?: string,
): Promise<RecordRewatchResult> => {
  const season = await tx.season.findUnique({
    where: { id: mediaId },
    select: {
      id: true,
      showId: true,
      rewatchCount: true,
      show: { select: { userId: true, tmdbId: true } },
      episodes: { select: { id: true, airDate: true } },
    },
  });

  if (!season || season.show.userId !== userId) {
    throw new NotFoundError(`Season not found: ${mediaId}`);
  }

  // One group for the whole batch: the season log and every episode log share
  // it, so a delete can target exactly this rewatch.
  const groupId = randomUUID();
  const log = await tx.rewatchLog.create({
    data: {
      id: groupId,
      groupId,
      clientRequestId,
      userId,
      mediaType: dbMediaType,
      mediaId: season.id,
      rewatchedAt,
      showId: season.showId,
      seasonId: season.id,
    },
    select: { id: true },
  });

  const episodeLogs: CreateRewatchLogData[] = season.episodes.map((episode) => ({
    userId,
    mediaType: DbRewatchMediaType.EPISODE,
    mediaId: episode.id,
    rewatchedAt,
    groupId,
    showId: season.showId,
    seasonId: season.id,
    episodeId: episode.id,
  }));
  await createRewatchLogs(tx, episodeLogs);

  await tx.episode.updateMany({
    where: { seasonId: season.id },
    data: { rewatchCount: { increment: 1 } },
  });

  // Rewatches belong to episodes that have already aired. Future episodes can
  // still receive the cascade counter/log, but are never marked watched early.
  const now = new Date();
  const airedEpisodeIds = season.episodes
    .filter((episode) => !episode.airDate || episode.airDate <= now)
    .map((episode) => episode.id);
  await markEpisodesWatched(tx, airedEpisodeIds, rewatchedAt);
  // The season counter is derived from the episode counters, never bumped.
  const seasonRewatchCount = await syncSeasonRewatchCount(tx, season.id);
  await refreshShowTracking(tx, season.showId, userId, rewatchedAt);

  return {
    mediaType: 'season',
    mediaId: season.id,
    tmdbId: season.show.tmdbId,
    rewatchCount: seasonRewatchCount,
    logId: log.id,
    rewatchedAt,
  };
};

export const recordShowRewatch = async (
  tx: Prisma.TransactionClient,
  userId: string,
  mediaId: string,
  rewatchedAt: Date,
  dbMediaType: DbRewatchMediaType,
  clientRequestId?: string,
): Promise<RecordRewatchResult> => {
  const show = await tx.show.findUnique({
    where: { id: mediaId },
    select: {
      id: true,
      userId: true,
      tmdbId: true,
      rewatchCount: true,
      seasons: {
        select: {
          id: true,
          episodes: { select: { id: true } },
        },
      },
    },
  });

  if (!show || show.userId !== userId) {
    throw new NotFoundError(`Show not found: ${mediaId}`);
  }

  const groupId = randomUUID();
  const log = await tx.rewatchLog.create({
    data: {
      id: groupId,
      groupId,
      clientRequestId,
      userId,
      mediaType: dbMediaType,
      mediaId: show.id,
      rewatchedAt,
      showId: show.id,
    },
    select: { id: true },
  });

  const seasonLogs: CreateRewatchLogData[] = show.seasons.map((season) => ({
    userId,
    mediaType: DbRewatchMediaType.SEASON,
    mediaId: season.id,
    rewatchedAt,
    groupId,
    showId: show.id,
    seasonId: season.id,
  }));
  const episodeLogs: CreateRewatchLogData[] = show.seasons.flatMap((season) =>
    season.episodes.map((episode) => ({
      userId,
      mediaType: DbRewatchMediaType.EPISODE,
      mediaId: episode.id,
      rewatchedAt,
      groupId,
      showId: show.id,
      seasonId: season.id,
      episodeId: episode.id,
    })),
  );
  await createRewatchLogs(tx, [...seasonLogs, ...episodeLogs]);

  const episodeIds = show.seasons.flatMap((season) =>
    season.episodes.map((episode) => episode.id),
  );

  await tx.show.update({
    where: { id: show.id },
    data: { rewatchCount: { increment: 1 } },
  });
  if (episodeIds.length > 0) {
    await tx.episode.updateMany({
      where: { id: { in: episodeIds } },
      data: { rewatchCount: { increment: 1 } },
    });
  }

  await markEpisodesWatched(tx, episodeIds, rewatchedAt);
  await syncShowSeasonRewatchCounts(tx, show.id);
  await refreshShowTracking(tx, show.id, userId, rewatchedAt);

  return {
    mediaType: 'show',
    mediaId: show.id,
    tmdbId: show.tmdbId,
    rewatchCount: show.rewatchCount + 1,
    logId: log.id,
    rewatchedAt,
  };
};

export const recordMovieRewatch = async (
  tx: Prisma.TransactionClient,
  userId: string,
  mediaId: string,
  rewatchedAt: Date,
  dbMediaType: DbRewatchMediaType,
  clientRequestId?: string,
): Promise<RecordRewatchResult> => {
  const movie = await tx.movie.findUnique({
    where: { id: mediaId },
    select: {
      id: true,
      userId: true,
      tmdbId: true,
      rewatchCount: true,
      tracking: { select: { startedAt: true } },
    },
  });

  if (!movie || movie.userId !== userId) {
    throw new NotFoundError(`Movie not found: ${mediaId}`);
  }

  const groupId = randomUUID();
  const log = await tx.rewatchLog.create({
    data: {
      id: groupId,
      groupId,
      clientRequestId,
      userId,
      mediaType: dbMediaType,
      mediaId: movie.id,
      rewatchedAt,
      movieId: movie.id,
    },
    select: { id: true },
  });

  await tx.movie.update({
    where: { id: movie.id },
    data: { rewatchCount: { increment: 1 } },
  });

  const timestamps = buildTrackingTimestamps(
    'COMPLETED',
    movie.tracking?.startedAt,
    rewatchedAt,
  );
  await tx.movieTracking.upsert({
    where: { movieId: movie.id },
    create: { movieId: movie.id, status: 'COMPLETED', ...timestamps },
    update: { status: 'COMPLETED', ...timestamps },
  });

  return {
    mediaType: 'movie',
    mediaId: movie.id,
    tmdbId: movie.tmdbId,
    rewatchCount: movie.rewatchCount + 1,
    logId: log.id,
    rewatchedAt,
  };
};
