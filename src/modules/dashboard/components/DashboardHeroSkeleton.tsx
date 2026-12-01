import { Skeleton } from '@/shared/ui/Skeleton';

/**
 * The curtain hero's skeleton — its box model, measured from the rendered page
 * rather than read off the component's classes.
 *
 * One frost panel: headline block (`min-h-[28rem]` at `lg`), then the marquee with
 * the coverage column and the four-cell strip. Every block carries a height — a
 * sizeless placeholder is invisible and causes the reflow the system forbids.
 */
export const DashboardHeroSkeleton = () => (
  <section className="glass-panel overflow-hidden rounded-card">
    <div className="flex flex-col">
      <div className="space-y-4 px-6 pt-10 pb-8 sm:px-10 sm:pt-14 sm:pb-10 lg:min-h-[28rem] lg:pt-16">
        <Skeleton className="h-3 w-36" />
        <div className="space-y-2.5">
          <Skeleton className="h-11 w-full max-w-lg sm:h-12" />
          <Skeleton className="h-11 w-2/3 max-w-md sm:h-12" />
        </div>
        <Skeleton className="h-4 w-full max-w-xl" />
        <Skeleton className="h-3 w-56" />
      </div>

      <div className="border-t border-line-strong/60 bg-surface-sunken/60 px-6 py-5 sm:px-10">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-8">
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-5 w-12" />
            </div>
            <Skeleton className="h-1.5 w-full rounded-pill" />
            <Skeleton className="h-3 w-52" />
          </div>

          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-control bg-line sm:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="min-w-0 space-y-1.5 bg-surface-sunken px-3 py-3 sm:px-4">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-6 w-10" />
                <Skeleton className="h-3 w-14" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);
