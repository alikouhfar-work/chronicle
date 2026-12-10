import { Skeleton } from '@/shared/ui/Skeleton';

/**
 * The follow-graph page's box model: heading, the caption row, the two tabs, then
 * the rows. One file for both directions — the two routes render the same shape, so
 * a second copy would only be a place for the counts to drift.
 */
const ProfileGraphLoading = () => (
  <article
    id="profile-graph-skeleton"
    aria-busy="true"
    aria-label="Loading follow lists"
    className="animate-fade-in space-y-6 font-sans select-none md:space-y-8"
  >
    <Skeleton className="h-10 w-[157px]" radius="control" />

    <div className="space-y-2">
      <Skeleton className="h-7 w-56 rounded-xs" />
      <Skeleton className="h-4 w-40 rounded-xs" />
    </div>

    <div className="space-y-5">
      <div className="flex items-center gap-5 border-b border-line pb-2">
        {/* `TabNav` draws 44px labels on the hairline with no radius. */}
        <Skeleton className="h-11 w-[86px]" radius="none" />
        <Skeleton className="h-11 w-[85px]" radius="none" />
      </div>
      <div className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <div key={row} className="flex min-h-14 items-center gap-3 px-3.5 py-2.5">
            <Skeleton className="size-9 shrink-0 rounded-pill" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-3.5 w-32 rounded-xs" />
              <Skeleton className="h-2.5 w-24 rounded-xs" />
            </div>
            <Skeleton className="h-6 w-20 shrink-0 rounded-pill" />
          </div>
        ))}
      </div>
    </div>
  </article>
);

export default ProfileGraphLoading;
