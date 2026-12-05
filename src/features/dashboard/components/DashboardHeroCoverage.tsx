import { IconCircleCheck, IconHourglass } from '@tabler/icons-react';
import { DASHBOARD_HERO_COPY } from '@/features/dashboard/constants';
import { backlogLine } from '@/features/dashboard/lib/heroFigures';
import type { DashboardHeroCoverageProps } from '@/features/dashboard/types/dashboardHero';

/**
 * Coverage and backlog: the honest pair, and the reason the hero earns its space.
 *
 * Watched over **aired**, not `COMPLETED` titles over total titles — the metric
 * it replaces scored a series two episodes into its third season as zero. The
 * rail clamps at 100 and says "Ahead of broadcast" in words when tracking runs
 * past what has aired, so the bar never renders a dishonest percentage.
 *
 * It sits in the curtain's marquee rather than in a card of its own: the figures
 * are the payoff of the image above them, not a separate widget.
 */
export const DashboardHeroCoverage = ({ stats }: DashboardHeroCoverageProps) => {
  if (stats.episodesAired === 0) {
    return (
      <p className="text-xs leading-relaxed text-ink-muted">{DASHBOARD_HERO_COPY.nothingAired}</p>
    );
  }

  return (
    <div className="min-w-0 space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-micro font-semibold tracking-label text-ink-subtle uppercase">
          {DASHBOARD_HERO_COPY.coverageLabel}
        </p>

        {stats.aheadOfBroadcast ? (
          <span className="apple-badge border border-info/30 bg-info-soft text-info">
            {DASHBOARD_HERO_COPY.aheadOfBroadcast}
          </span>
        ) : (
          <span className="text-lg font-extrabold text-ink tabular-nums">
            {stats.watchedPercent}%
          </span>
        )}
      </div>

      <div
        role="progressbar"
        aria-valuenow={stats.watchedPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${stats.episodesWatched} of ${stats.episodesAired} aired episodes watched`}
        className="h-1.5 w-full overflow-hidden rounded-pill bg-surface-strong"
      >
        <div
          className="h-full rounded-pill bg-accent-strong transition-all duration-500"
          style={{ width: `${stats.watchedPercent}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
        <span className="tabular-nums">
          <span className="font-bold text-ink-secondary">{stats.episodesWatched}</span>
          {' of '}
          {stats.episodesAired} aired episodes watched
        </span>

        <span aria-hidden className="text-ink-disabled">
          ·
        </span>

        <span className="inline-flex items-center gap-1.5">
          {stats.backlogEpisodes === 0 ? (
            <IconCircleCheck size={13} className="shrink-0 text-success" aria-hidden />
          ) : (
            <IconHourglass size={13} className="shrink-0 text-warning" aria-hidden />
          )}
          <span className={stats.backlogEpisodes === 0 ? 'text-ink-muted' : 'text-ink-secondary'}>
            <span className="font-bold">{DASHBOARD_HERO_COPY.backlogLabel}</span>{' '}
            {backlogLine(stats)}
          </span>
        </span>
      </div>
    </div>
  );
};
