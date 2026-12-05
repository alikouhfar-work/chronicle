import { formatMinutes } from '@/shared/lib/formatMinutes';
import { PROFILE_STAT_ROWS } from '@/features/user/constants';
import type { ProfileStats, ProfileStatCell } from '@/features/user/types/profileStats';

const count = (value: number): string => value.toLocaleString('en-US');

/**
 * Turns the aggregate row into the four cells the ledger strip renders. Kept
 * pure and outside the component so the wording and the number formatting are
 * testable without a DOM.
 */
export const buildProfileStatCells = (stats: ProfileStats): ProfileStatCell[] =>
  PROFILE_STAT_ROWS.map((row) => {
    switch (row.id) {
      case 'films':
        return { ...row, value: count(stats.filmCount), hint: 'in the library' };
      case 'series':
        return { ...row, value: count(stats.seriesCount), hint: `${stats.inProgressSeries} in progress` };
      case 'episodes':
        return { ...row, value: count(stats.episodesWatched), hint: 'marked watched' };
      case 'time':
        return {
          ...row,
          value: stats.minutesWatched > 0 ? formatMinutes(stats.minutesWatched) : '—',
          hint: 'of screen time',
        };
    }
  });
