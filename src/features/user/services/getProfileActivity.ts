import 'server-only';

import { prisma } from '@/infra/db/prisma';
import { buildProfileActivity } from '@/features/user/lib/profileActivity';
import { PROFILE_ACTIVITY_LIMIT } from '@/features/user/constants/profileActivity';
import type { ProfileActivityItem } from '@/features/user/types/profileActivity';
import type { EpisodeWatchBatch } from '@/features/user/lib/profileActivity';

/** How many raw watch rows the feed reads before collapsing them into events. */
const WATCH_ROW_WINDOW = 200;

/**
 * The profile's activity spine.
 *
 * Two sources, both real timestamps: `EpisodeTracking.watchedAt` for watches and
 * `MovieTracking.completedAt` for finished films. Nothing is inferred from
 * `updatedAt`, which moves on any edit including a rating and would report
 * activity that never happened.
 *
 * The show tree is read once for the window of watched rows, not per row — a
 * profile can carry hundreds of episodes and a per-row load would be N+1.
 */
export const getProfileActivity = async (ownerId: string): Promise<ProfileActivityItem[]> => {
  const [watched, films] = await Promise.all([
    prisma.episodeTracking.findMany({
      where: {
        watched: true,
        watchedAt: { not: null },
        episode: { season: { show: { userId: ownerId } } },
      },
      orderBy: { watchedAt: 'desc' },
      take: WATCH_ROW_WINDOW,
      select: {
        watchedAt: true,
        episode: {
          select: {
            episodeNumber: true,
            season: {
              select: {
                seasonNumber: true,
                show: {
                  select: {
                    id: true,
                    tmdbId: true,
                    name: true,
                    posterPath: true,
                    seasons: {
                      select: {
                        episodes: {
                          select: { tracking: { select: { watched: true } } },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    }),
    prisma.movieTracking.findMany({
      where: { status: 'COMPLETED', completedAt: { not: null }, movie: { userId: ownerId } },
      orderBy: { completedAt: 'desc' },
      take: PROFILE_ACTIVITY_LIMIT,
      select: {
        completedAt: true,
        movie: { select: { tmdbId: true, name: true, posterPath: true, runtime: true } },
      },
    }),
  ]);

  const batches: EpisodeWatchBatch[] = watched.map((row) => {
    const show = row.episode.season.show;
    const episodes = show.seasons.flatMap((season) => season.episodes);
    return {
      showId: show.id,
      tmdbId: show.tmdbId,
      showName: show.name,
      posterPath: show.posterPath,
      seasonNumber: row.episode.season.seasonNumber,
      episodeNumber: row.episode.episodeNumber,
      watchedAt: row.watchedAt,
      totalEpisodes: episodes.length,
      totalWatched: episodes.filter((episode) => episode.tracking?.watched).length,
    };
  });

  return buildProfileActivity(
    batches,
    films.map((row) => ({
      tmdbId: row.movie.tmdbId,
      title: row.movie.name,
      posterPath: row.movie.posterPath,
      runtime: row.movie.runtime,
      completedAt: row.completedAt!,
    })),
    PROFILE_ACTIVITY_LIMIT,
  );
};
