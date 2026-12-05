import type { TrackedMovie } from '@/features/movie';
import type { TrackedShow } from '@/features/show';
import type { WatchStats } from '@/features/dashboard/types/watchStats';

const isAired = (airDate: Date | null, now: Date): boolean =>
  airDate !== null && airDate.getTime() <= now.getTime();

/** A film is watched if it is marked complete or has a watch logged against it. */
const isFilmWatched = (movie: TrackedMovie): boolean =>
  movie.tracking?.status === 'COMPLETED' || movie.rewatchCount > 0;

const runtimeOf = (runtime: number | null): number =>
  runtime !== null && Number.isFinite(runtime) && runtime > 0 ? runtime : 0;

/**
 * Pure aggregation — safe in Server Components (no hooks, no client state).
 *
 * `now` is a parameter so the aired/unwatched split is testable instead of
 * depending on the wall clock of whichever suite happens to run.
 */
export const computeWatchStats = (
  shows: TrackedShow[],
  movies: TrackedMovie[],
  now: Date = new Date(),
): WatchStats => {
  let episodesWatched = 0;
  let episodesAired = 0;
  let backlogEpisodes = 0;
  let backlogMinutes = 0;
  let episodeMinutes = 0;
  let rewatchCount = 0;

  for (const show of shows) {
    rewatchCount += show.rewatchCount;

    for (const season of show.seasons) {
      // Season 0 is extras. Counting it inflates both sides of the ratio — one
      // measured library carried 93 extras among 210 rows, which reported a
      // 135-episode backlog where the truth was 42.
      if (season.seasonNumber === 0) continue;

      for (const episode of season.episodes) {
        const watched = episode.tracking?.watched === true;

        if (watched) {
          episodesWatched += 1;
          episodeMinutes += runtimeOf(episode.runtime);
        }

        if (!isAired(episode.airDate, now)) continue;

        episodesAired += 1;

        if (!watched) {
          backlogEpisodes += 1;
          backlogMinutes += runtimeOf(episode.runtime);
        }
      }
    }
  }

  let filmsWatched = 0;
  let filmMinutes = 0;

  for (const movie of movies) {
    rewatchCount += movie.rewatchCount;

    if (!isFilmWatched(movie)) continue;

    filmsWatched += 1;
    filmMinutes += runtimeOf(movie.runtime);
  }

  // Watched can exceed aired (a season tracked ahead of broadcast), so the
  // ratio is clamped rather than allowed to render 111%.
  const aheadOfBroadcast = episodesWatched > episodesAired;
  const watchedPercent =
    episodesAired === 0
      ? 0
      : Math.min(100, Math.round((episodesWatched / episodesAired) * 100));

  return {
    showsTracked: shows.length,
    moviesTracked: movies.length,
    episodesWatched,
    episodesAired,
    backlogEpisodes,
    backlogMinutes,
    filmsWatched,
    rewatchCount,
    episodeMinutes,
    filmMinutes,
    totalMinutes: episodeMinutes + filmMinutes,
    watchedPercent,
    aheadOfBroadcast,
    isEmpty: shows.length === 0 && movies.length === 0,
  };
};
