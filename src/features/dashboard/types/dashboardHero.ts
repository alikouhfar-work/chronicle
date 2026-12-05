import type { TrackedMovie } from '@/features/movie';
import type { TrackedShow } from '@/features/show';
import type { LedgerCell } from '@/features/dashboard/types/ledgerCell';
import type { WatchStats } from '@/features/dashboard/types/watchStats';
import type { HeroCurtain } from '@/features/dashboard/types/heroCurtain';

/**
 * Props for the hero and its pieces. The pieces take `WatchStats`, not the raw
 * tracked rows: the aggregation happens once in `DashboardHero`, so a child
 * cannot re-walk 900 episodes to produce a number the hero already holds.
 */
export type DashboardHeroStatsProps = {
  trackedShows: TrackedShow[];
  trackedMovies: TrackedMovie[];
};

export type DashboardHeroShellProps = {
  stats: WatchStats;
  curtain: HeroCurtain | null;
};

/** The copy block — carries the page's only `h1`. */
export type DashboardHeroIntroProps = {
  stats: WatchStats;
};

export type DashboardHeroCurtainProps = {
  curtain: HeroCurtain | null;
};

export type DashboardHeroFigureProps = {
  label: string;
  value: string;
  caption: string;
};

export type DashboardHeroCoverageProps = {
  stats: WatchStats;
};

export type DashboardHeroLedgerProps = {
  cells: LedgerCell[];
};

export type DashboardHeroLedgerCellProps = {
  cell: LedgerCell;
};

export type DashboardHeroEmptyProps = {
  heading: string;
  title: string;
  description: string;
  actionLabel: string;
};
