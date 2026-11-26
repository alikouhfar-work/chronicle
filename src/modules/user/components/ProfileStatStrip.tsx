import type { ProfileStatStripProps } from '@/modules/user/types/profileStatStrip';

/**
 * The ledger strip: four counted facts about the shelf, divided by hairlines
 * rather than boxed into cards. Each cell leads with the number because the
 * number is what a visitor came to compare; the label and the hint qualify it.
 */
export const ProfileStatStrip = ({ cells }: ProfileStatStripProps) => (
  <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-4">
    {cells.map((cell) => (
      <div key={cell.id} className="min-w-0 bg-surface px-4 py-4 sm:px-5 sm:py-5">
        <dt className="text-micro font-semibold tracking-wide text-ink-subtle uppercase">
          {cell.label}
        </dt>
        <dd className="mt-1.5 space-y-0.5">
          <span className="block truncate text-xl font-extrabold tracking-tight text-ink tabular-nums sm:text-2xl">
            {cell.value}
          </span>
          {cell.hint && <span className="block truncate text-micro text-ink-muted">{cell.hint}</span>}
        </dd>
      </div>
    ))}
  </dl>
);
