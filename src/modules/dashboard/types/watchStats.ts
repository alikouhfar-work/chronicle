/**
 * The hero band's numbers.
 *
 * `watchedPercent` is episodes watched over episodes **aired** — a monotonic
 * ratio. The band it replaces reported `COMPLETED titles / total titles`, which
 * scores a series two episodes into its third season as zero and reads as
 * failure the more faithfully the app is used. See
 * `references/dashboard-metrics.md` in the chronicle skill.
 */
export type WatchStats = {
  showsTracked: number;
  moviesTracked: number;
  episodesWatched: number;
  episodesAired: number;
  /** Aired and unwatched — the honest backlog, extras (season 0) excluded. */
  backlogEpisodes: number;
  backlogMinutes: number;
  /** Marked complete, or watched at least once through `rewatchCount`. */
  filmsWatched: number;
  rewatchCount: number;
  episodeMinutes: number;
  filmMinutes: number;
  totalMinutes: number;
  /** Clamped to 100: watched can exceed aired when tracking runs ahead. */
  watchedPercent: number;
  aheadOfBroadcast: boolean;
  /** No shows and no films — the band renders its designed empty state. */
  isEmpty: boolean;
};
