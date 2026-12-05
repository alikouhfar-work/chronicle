import type { ProfileActivityItem, ProfileActivityKind } from '@/features/user/types/profileActivity';

/**
 * `Nov 20` for a stored timestamp, formatted server-side with a fixed locale and
 * zone so the string is identical in every render and cannot disagree with the
 * client during hydration. The spotlight's "Added" line needs an absolute date, not
 * a relative one — it qualifies when the title entered the library.
 */
export const formatAbsoluteDay = (value: Date): string =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(value);

/** A watch batch as the database reports it, before it becomes a row. */
export type EpisodeWatchBatch = {
  showId: string;
  tmdbId: number;
  showName: string;
  posterPath: string | null;
  seasonNumber: number;
  episodeNumber: number;
  watchedAt: Date | null;
  /** Every episode of the show, so a batch can say "12 of 12". */
  totalEpisodes: number;
  totalWatched: number;
};

const plural = (count: number, word: string): string =>
  `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`;

const episodeCode = (season: number, episode: number): string =>
  `S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`;

/**
 * Turns the two raw sources into one ordered feed.
 *
 * The rule that matters: a batch of episodes watched on the same day for the same
 * show is **one** event, not forty. The demo library marks a whole season watched
 * in a single action, and forty identical rows would bury everything else. Two
 * different days stay two events, because "watched 12 episodes" and "watched 39
 * episodes" are genuinely different history.
 *
 * Pure and exported so the collapsing, the ordering and the copy can be tested
 * without a database.
 */
export const buildProfileActivity = (
  batches: EpisodeWatchBatch[],
  films: Array<{
    tmdbId: number;
    title: string;
    posterPath: string | null;
    runtime: number | null;
    completedAt: Date;
  }>,
  limit: number,
): ProfileActivityItem[] => {
  const byDay = new Map<string, EpisodeWatchBatch[]>();

  for (const batch of batches) {
    if (!batch.watchedAt) continue;
    const day = batch.watchedAt.toISOString().slice(0, 10);
    const key = `${batch.showId}|${day}`;
    byDay.set(key, [...(byDay.get(key) ?? []), batch]);
  }

  const episodeRows: ProfileActivityItem[] = [...byDay.entries()].map(([key, group]) => {
    const [showId, day] = key.split('|');
    const first = group[0]!;
    const at = new Date(`${day}T12:00:00.000Z`);
    const count = group.length;
    // A whole-show batch counts every watched episode so the row can say
    // "12 of 12 episodes"; a partial batch names the episode it ended on.
    const kind: ProfileActivityKind =
      first.totalWatched >= first.totalEpisodes && first.totalEpisodes > 0 ? 'series' : 'episodes';

    return {
      id: `eps-${showId}-${day}`,
      kind,
      title: first.showName,
      posterPath: first.posterPath,
      episodeLabel: count === 1 ? episodeCode(first.seasonNumber, first.episodeNumber) : null,
      detail:
        count === 1
          ? episodeCode(first.seasonNumber, first.episodeNumber)
          : kind === 'series'
            ? `${first.totalWatched} of ${first.totalEpisodes} episodes`
            : `${plural(count, 'episode')} logged`,
      href: `/library/tv/${first.tmdbId}`,
      at,
    };
  });

  const filmRows: ProfileActivityItem[] = films.map((film) => ({
    id: `film-${film.tmdbId}-${film.completedAt.toISOString()}`,
    kind: 'film',
    title: film.title,
    posterPath: film.posterPath,
    episodeLabel: null,
    detail: film.runtime && film.runtime > 0 ? `${film.runtime} minutes` : 'Finished',
    href: `/library/movie/${film.tmdbId}`,
    at: film.completedAt,
  }));

  return [...episodeRows, ...filmRows]
    .sort((left, right) => right.at.getTime() - left.at.getTime())
    .slice(0, limit);
};
