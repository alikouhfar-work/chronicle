import { getTmdbImageUrl } from '@/infra/tmdb/images';
import { DASHBOARD_HERO_COPY } from '@/features/dashboard/constants';
import type { HeroCurtain } from '@/features/dashboard/types/heroCurtain';
import type { TrackedMovie } from '@/features/movie';
import type { TrackedShow } from '@/features/show';

const addedAtOf = (entity: {
  tracking: { addedAt: Date } | null;
  lastSyncedAt?: Date;
  releaseDate?: Date | null;
}): number =>
  entity.tracking?.addedAt.getTime() ?? entity.lastSyncedAt?.getTime() ?? entity.releaseDate?.getTime() ?? 0;

/**
 * Picks the still that opens the hero: the most recently added title that actually
 * carries a backdrop.
 *
 * Two rules, both learned from what makes a hero wrong. It ranks by **addedAt**,
 * not by watch activity — the hero is a statement about the shelf, and a title you
 * watched last night is already in the ledger below. And it *walks past* titles
 * with no artwork instead of falling back to a gradient: an unattributed gradient
 * reads as decoration, and the curtain is supposed to be a fact.
 */
export const pickHeroCurtain = (
  shows: TrackedShow[],
  movies: TrackedMovie[],
): HeroCurtain | null => {
  const candidates: { at: number; make: () => HeroCurtain }[] = [];

  for (const show of shows) {
    if (!show.backdropPath) continue;

    const latest = latestEpisodeContext(show.seasons);

    candidates.push({
      at: addedAtOf(show),
      make: () => ({
        title: show.name,
        backdropPath: getTmdbImageUrl(show.backdropPath, 'backdrop', 'w1280'),
        mediaType: 'tv',
        href: `/library/tv/${show.tmdbId}`,
        context: latest
          ? DASHBOARD_HERO_COPY.curtainContext.tv(latest.seasonNumber, latest.episodeNumber)
          : null,
      }),
    });
  }

  for (const movie of movies) {
    if (!movie.backdropPath) continue;

    candidates.push({
      at: addedAtOf(movie),
      make: () => ({
        title: movie.name,
        backdropPath: getTmdbImageUrl(movie.backdropPath, 'backdrop', 'w1280'),
        mediaType: 'movie',
        href: `/library/movie/${movie.tmdbId}`,
        context: null,
      }),
    });
  }

  if (candidates.length === 0) return null;

  // `noUncheckedIndexedAccess` is on, so the reduce carries its own seed.
  const newest = candidates.reduce((best, candidate) =>
    candidate.at > best.at ? candidate : best,
  );

  return newest.make();
};

/** The furthest-along episode, for the `S3 · Episode 4` attribution. */
const latestEpisodeContext = (
  seasons: TrackedShow['seasons'],
): { seasonNumber: number; episodeNumber: number } | null => {
  let latest: { seasonNumber: number; episodeNumber: number } | null = null;

  for (const season of seasons) {
    if (season.seasonNumber === 0) continue;

    for (const episode of season.episodes) {
      if (!episode.tracking?.watched) continue;

      if (
        !latest ||
        season.seasonNumber > latest.seasonNumber ||
        (season.seasonNumber === latest.seasonNumber &&
          episode.episodeNumber > latest.episodeNumber)
      ) {
        latest = { seasonNumber: season.seasonNumber, episodeNumber: episode.episodeNumber };
      }
    }
  }

  return latest;
};
