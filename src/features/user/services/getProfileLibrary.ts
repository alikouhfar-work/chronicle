import 'server-only';

import { prisma } from '@/infra/db/prisma';
import type {
  ProfileLibrary,
  ProfileLibraryItem,
} from '@/features/user/types/profileLibrary';

const MOVIE_LIMIT = 60;
const SHOW_LIMIT = 60;

type MovieRow = {
  id: string;
  tmdbId: number;
  name: string;
  posterPath: string | null;
  releaseDate: Date | null;
  tracking: { status: string; rating: number | null } | null;
};

type ShowRow = {
  id: string;
  tmdbId: number;
  name: string;
  posterPath: string | null;
  firstAirDate: Date | null;
  tracking: { status: string } | null;
  seasons: Array<{ episodes: Array<{ tracking: { watched: boolean } | null }> }>;
};

const toMovieItem = (row: MovieRow): ProfileLibraryItem => ({
  id: row.id,
  tmdbId: row.tmdbId,
  name: row.name,
  posterPath: row.posterPath,
  mediaType: 'movie',
  year: row.releaseDate?.getFullYear() ?? null,
  status: row.tracking?.status ?? null,
  rating: row.tracking?.rating ?? null,
});

const toShowItem = (row: ShowRow): ProfileLibraryItem => {
  const episodes = row.seasons.flatMap((season) => season.episodes);
  return {
    id: row.id,
    tmdbId: row.tmdbId,
    name: row.name,
    posterPath: row.posterPath,
    mediaType: 'tv',
    year: row.firstAirDate?.getFullYear() ?? null,
    status: row.tracking?.status ?? null,
    rating: null,
    watchedEpisodes: episodes.filter((episode) => episode.tracking?.watched).length,
    totalEpisodes: episodes.length,
  };
};

/**
 * The media a profile shares. Scoped by `userId` — never by session — because
 * the caller has already decided access; see `canViewLibrary`. Both lists are
 * newest-first and capped, so a profile page stays one bounded read per type.
 */
export const getProfileLibrary = async (ownerId: string): Promise<ProfileLibrary> => {
  const [movies, shows] = await Promise.all([
    prisma.movie.findMany({
      where: { userId: ownerId },
      orderBy: { createdAt: 'desc' },
      take: MOVIE_LIMIT,
      select: {
        id: true,
        tmdbId: true,
        name: true,
        posterPath: true,
        releaseDate: true,
        tracking: { select: { status: true, rating: true } },
      },
    }),
    prisma.show.findMany({
      where: { userId: ownerId },
      orderBy: { createdAt: 'desc' },
      take: SHOW_LIMIT,
      select: {
        id: true,
        tmdbId: true,
        name: true,
        posterPath: true,
        firstAirDate: true,
        tracking: { select: { status: true } },
        seasons: {
          select: {
            episodes: { select: { tracking: { select: { watched: true } } } },
          },
        },
      },
    }),
  ]);

  return {
    movies: movies.map(toMovieItem),
    shows: shows.map(toShowItem),
  };
};
