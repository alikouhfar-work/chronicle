import 'server-only';

import { prisma } from '@/infra/db/prisma';
import type { ProfileStats } from '@/features/user/types/profileStats';

/**
 * The numbers a profile claims about itself. Every value is aggregated from
 * stored rows for this account only, so nothing is derived from the capped
 * poster preview and nothing leaks in from another library.
 *
 * Watched time follows the project rule: episode runtimes for watched episodes
 * plus the runtime of completed films. Rewatch logs carry no duration, so they
 * are never counted as minutes.
 */
export const getProfileStats = async (userId: string): Promise<ProfileStats> => {
  const [filmCount, seriesCount, filmStatuses, showStatuses, episodesWatched, episodeMinutes, filmMinutes, ratings] =
    await Promise.all([
      prisma.movie.count({ where: { userId } }),
      prisma.show.count({ where: { userId } }),
      prisma.movieTracking.groupBy({
        by: ['status'],
        where: { movie: { userId } },
        _count: { _all: true },
      }),
      prisma.showTracking.groupBy({
        by: ['status'],
        where: { show: { userId } },
        _count: { _all: true },
      }),
      prisma.episodeTracking.count({
        where: { watched: true, episode: { season: { show: { userId } } } },
      }),
      prisma.episode.aggregate({
        _sum: { runtime: true },
        where: { tracking: { watched: true }, season: { show: { userId } } },
      }),
      prisma.movie.aggregate({
        _sum: { runtime: true },
        where: { userId, tracking: { status: 'COMPLETED' } },
      }),
      prisma.movieTracking.aggregate({
        _avg: { rating: true },
        _count: { rating: true },
        where: { movie: { userId } },
      }),
    ]);

  const completedMovies = filmStatuses.find((row) => row.status === 'COMPLETED')?._count._all ?? 0;
  const completedSeries = showStatuses.find((row) => row.status === 'COMPLETED')?._count._all ?? 0;
  const inProgressSeries = showStatuses.find((row) => row.status === 'WATCHING')?._count._all ?? 0;

  const average = ratings._avg.rating;
  const ratedFilms = ratings._count.rating;

  return {
    filmCount,
    seriesCount,
    completedTitles: completedMovies + completedSeries,
    inProgressSeries,
    episodesWatched,
    minutesWatched: (episodeMinutes._sum.runtime ?? 0) + (filmMinutes._sum.runtime ?? 0),
    averageRating: average === null ? null : Math.round(average * 10) / 10,
    ratedFilms,
  };
};
