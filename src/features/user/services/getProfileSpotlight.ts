import 'server-only';

import { prisma } from '@/infra/db/prisma';
import type { ProfileSpotlight } from '@/features/user/types/profileSpotlight';

/**
 * The one title a profile is watching right now.
 *
 * "In progress" means a tracking status of WATCHING, which is the user's own
 * declaration — a show with unwatched episodes but no WATCHING marker is not
 * something they are watching, it is something they have not started. That
 * distinction is why this reads `status` rather than computing progress.
 *
 * Ordering makes the pick deterministic and explainable: the most recently
 * touched show first, then films, then anything else. `updatedAt` is acceptable
 * here only because the status itself is the filter — a rating edit on a WATCHING
 * film bumps it, which is exactly the title the viewer was last engaged with.
 */
export const getProfileSpotlight = async (ownerId: string): Promise<ProfileSpotlight | null> => {
  const [show, movie] = await Promise.all([
    prisma.show.findFirst({
      where: { userId: ownerId, tracking: { status: 'WATCHING' } },
      orderBy: { tracking: { updatedAt: 'desc' } },
      select: {
        tmdbId: true,
        name: true,
        posterPath: true,
        firstAirDate: true,
        tracking: { select: { status: true, addedAt: true } },
        seasons: {
          select: { episodes: { select: { tracking: { select: { watched: true } } } } },
        },
      },
    }),
    prisma.movie.findFirst({
      where: { userId: ownerId, tracking: { status: 'WATCHING' } },
      orderBy: { tracking: { updatedAt: 'desc' } },
      select: {
        tmdbId: true,
        name: true,
        posterPath: true,
        releaseDate: true,
        runtime: true,
        tracking: { select: { status: true, addedAt: true } },
      },
    }),
  ]);

  const showUpdated = show?.tracking?.addedAt;
  const movieUpdated = movie?.tracking?.addedAt;

  // A film beats a show only when it was touched more recently.
  const preferMovie =
    movie !== null && (show === null || (movieUpdated?.getTime() ?? 0) > (showUpdated?.getTime() ?? 0));

  if (preferMovie && movie) {
    return {
      kind: 'movie',
      title: movie.name,
      tmdbId: movie.tmdbId,
      posterPath: movie.posterPath,
      year: movie.releaseDate?.getFullYear() ?? null,
      runtime: movie.runtime > 0 ? movie.runtime : null,
      addedAt: movie.tracking!.addedAt,
      status: movie.tracking!.status,
    };
  }

  if (show) {
    const episodes = show.seasons.flatMap((season) => season.episodes);
    return {
      kind: 'show',
      title: show.name,
      tmdbId: show.tmdbId,
      posterPath: show.posterPath,
      year: show.firstAirDate?.getFullYear() ?? null,
      watchedEpisodes: episodes.filter((episode) => episode.tracking?.watched).length,
      totalEpisodes: episodes.length,
      addedAt: show.tracking!.addedAt,
      status: show.tracking!.status,
    };
  }

  return null;
};
