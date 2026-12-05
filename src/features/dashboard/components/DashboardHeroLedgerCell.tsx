import type { DashboardHeroLedgerCellProps } from '@/features/dashboard/types/dashboardHero';

/**
 * One figure: label first, number second, qualifier third.
 *
 * The number is the largest thing in the cell because it is what the hero is for.
 * The glyph sits inline with the label — never in its own rounded tile, which is
 * the "icon topper" tell the design system forbids. The warning tone is carried by
 * the glyph *and* by the label text ("Backlog"), so colour is never the only
 * signal.
 *
 * The cell paints `surface-sunken` rather than inheriting the marquee's translucent
 * wash: these are figures, and a number that shifts contrast with the artwork
 * behind it is a number you cannot trust at a glance.
 */
export const DashboardHeroLedgerCell = ({ cell }: DashboardHeroLedgerCellProps) => {
  const Icon = cell.icon;
  const isWarning = cell.tone === 'warning';

  return (
    <div className="min-w-0 bg-surface-sunken px-3 py-3 sm:px-4">
      <dt
        className={`flex items-center gap-1.5 text-micro font-semibold tracking-wide uppercase ${
          isWarning ? 'text-warning' : 'text-ink-subtle'
        }`}
      >
        <Icon size={13} aria-hidden className="shrink-0" />
        <span className="truncate">{cell.label}</span>
      </dt>

      <dd className="mt-1.5 min-w-0">
        <span className="block text-xl font-extrabold tracking-tight text-ink tabular-nums">
          {cell.value}
        </span>
        <span className="mt-0.5 block truncate text-micro text-ink-muted">{cell.hint}</span>
      </dd>
    </div>
  );
};
