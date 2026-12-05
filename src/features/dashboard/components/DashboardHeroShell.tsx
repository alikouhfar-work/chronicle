import { DashboardHeroIntro } from '@/features/dashboard/components/DashboardHeroIntro';
import { DashboardHeroCurtain } from '@/features/dashboard/components/DashboardHeroCurtain';
import { DashboardHeroCoverage } from '@/features/dashboard/components/DashboardHeroCoverage';
import { DashboardHeroLedger } from '@/features/dashboard/components/DashboardHeroLedger';
import { DASHBOARD_LEDGER_ROWS } from '@/features/dashboard/constants';
import { buildLedgerCells } from '@/features/dashboard/lib/heroFigures';
import type { DashboardHeroShellProps } from '@/features/dashboard/types/dashboardHero';

/**
 * The curtain hero.
 *
 * One surface, not a title block with a card beside it. The reading order is the
 * point: the artwork opens it, the headline sits *in* it, and the numbers land on
 * the solid floor the scrim ramps into. Before this, the dashboard stacked a
 * `PageShell` header, then a frosted panel, then a card inside that panel — three
 * blocks and two blurs to say one thing.
 *
 * ### Why the sizes are what they are
 *
 * The readable column is capped at `max-w-2xl`… actually at `max-w-[46rem]` for
 * the headline block so a 6xl line does not run the full 1216px frame — a display
 * line wider than ~46rem loses its line breaks and reads as a banner. The figures
 * below take the full width because they are a strip, not prose.
 *
 * The `min-h` is in `rem` (`28rem`) because it must scale with the type, and it is
 * a floor rather than a height: on a phone the content decides, on a desktop the
 * artwork gets room to breathe.
 */
export const DashboardHeroShell = ({ stats, curtain }: DashboardHeroShellProps) => (
  <section className="glass-panel relative isolate overflow-hidden rounded-card">
    <DashboardHeroCurtain curtain={curtain} />

    <div className="relative z-10 flex flex-col">
      <div className="px-6 pt-10 pb-8 sm:px-10 sm:pt-14 sm:pb-10 lg:min-h-[28rem] lg:pt-16">
        <DashboardHeroIntro stats={stats} />
      </div>

      {/* The marquee: coverage and the counted strip, on the scrim's solid floor. */}
      <div className="mt-auto border-t border-line-strong/60 bg-surface-sunken/60 px-6 py-5 backdrop-blur-sm sm:px-10">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-8">
          <DashboardHeroCoverage stats={stats} />
          <DashboardHeroLedger cells={buildLedgerCells(stats, DASHBOARD_LEDGER_ROWS)} />
        </div>
      </div>
    </div>
  </section>
);
