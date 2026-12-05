import type { LedgerRow } from '@/features/dashboard/types/ledgerCell';
import type { WatchStats } from '@/features/dashboard/types/watchStats';
import { formatMinutes } from '@/shared/lib/formatMinutes';

const plural = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

export const backlogLine = (stats: WatchStats): string => {
  if (stats.episodesAired === 0) return 'Nothing has aired yet — this fills in as episodes land.';
  if (stats.backlogEpisodes === 0) return 'Nothing owed — every aired episode is watched.';

  return `${plural(stats.backlogEpisodes, 'episode', 'episodes')} · ${formatMinutes(
    stats.backlogMinutes,
  )} to catch up`;
};

export const coverageLine = (stats: WatchStats): string =>
  `${stats.episodesWatched} of ${stats.episodesAired} aired episodes watched`;

/**
 * Fills the static ledger table with this library's figures.
 *
 * A row that reads zero stays on the board: "Rewatches 0" is a fact about the
 * shelf, and hiding it would make the band's height depend on behaviour the
 * user cannot see. Only the backlog carries a tone, and only while it is owed.
 */
export const buildLedgerCells = (
  stats: WatchStats,
  rows: readonly LedgerRow[],
): import('@/features/dashboard/types/ledgerCell').LedgerCell[] =>
  rows.map((row) => {
    switch (row.id) {
      case 'series':
        return { ...row, value: String(stats.showsTracked), hint: 'tracked' };
      case 'films':
        return {
          ...row,
          value: String(stats.moviesTracked),
          hint: `${plural(stats.filmsWatched, 'film', 'films')} watched`,
        };
      case 'backlog':
        return {
          ...row,
          value: String(stats.backlogEpisodes),
          hint: stats.backlogEpisodes === 0 ? 'nothing owed' : formatMinutes(stats.backlogMinutes),
          ...(stats.backlogEpisodes > 0 ? { tone: 'warning' as const } : {}),
        };
      case 'rewatches':
        return {
          ...row,
          value: String(stats.rewatchCount),
          hint: stats.rewatchCount === 0 ? 'none yet' : 'logged again',
        };
    }
  });
