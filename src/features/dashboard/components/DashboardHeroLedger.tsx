import { DashboardHeroLedgerCell } from '@/features/dashboard/components/DashboardHeroLedgerCell';
import type { DashboardHeroLedgerProps } from '@/features/dashboard/types/dashboardHero';

/**
 * The counted strip: four facts divided by hairlines rather than boxed into tiles.
 *
 * Same shape as the profile's stat strip, at the density the hero can afford. On
 * the marquee a bordered box per figure would add four rectangles to a surface
 * that already carries a border, a scrim and an image — the divider is the only
 * separation the strip needs. `gap-px` over a `bg-line` backdrop draws it, so the
 * seams cannot double up the way four independent borders would.
 */
export const DashboardHeroLedger = ({ cells }: DashboardHeroLedgerProps) => (
  <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-control bg-line sm:grid-cols-4">
    {cells.map((cell) => (
      <DashboardHeroLedgerCell key={cell.id} cell={cell} />
    ))}
  </dl>
);
