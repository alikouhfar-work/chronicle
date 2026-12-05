import { formatMinutes } from '@/shared/lib/formatMinutes';
import type { ProfileStats } from '@/features/user/types/profileStats';
import type { ProfileRailStats } from '@/features/user/types/profileRail';

const count = (value: number): string => value.toLocaleString('en-US');

/**
 * The rail's four counted facts, as display strings.
 *
 * Pure and outside the component so the formatting is testable without a DOM, and
 * separate from `buildProfileStatCells` because the rail weighs them differently:
 * three counts and one duration, with no per-cell hint competing for space in a
 * 296px column.
 */
export const buildRailStats = (stats: ProfileStats): ProfileRailStats => ({
  films: count(stats.filmCount),
  series: count(stats.seriesCount),
  episodes: count(stats.episodesWatched),
  watched: stats.minutesWatched > 0 ? formatMinutes(stats.minutesWatched) : '—',
});
