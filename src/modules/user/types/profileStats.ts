/**
 * Aggregate numbers behind a profile's ledger strip. Every value is counted
 * from stored rows server-side, never inferred from the capped library preview
 * (`getProfileLibrary` reads at most 60 titles per type), so a large library is
 * never under-reported.
 */
export type ProfileStats = {
  /** Every film the account tracks, whatever its status. */
  filmCount: number;
  seriesCount: number;
  /** Films and series whose tracking status is COMPLETED. */
  completedTitles: number;
  /** Series currently marked as being watched. */
  inProgressSeries: number;
  episodesWatched: number;
  /** Episode runtimes plus completed-film runtimes, in minutes. */
  minutesWatched: number;
  /** Mean of the non-null film ratings, to one decimal. */
  averageRating: number | null;
  ratedFilms: number;
};

/** One cell of the ledger strip. */
export type ProfileStatId = 'films' | 'series' | 'episodes' | 'time';

export type ProfileStatRow = {
  id: ProfileStatId;
  label: string;
};

export type ProfileStatCell = ProfileStatRow & {
  value: string;
  hint?: string;
};
