import { Skeleton } from '@/shared/ui/Skeleton';

/**
 * The public profile's box model with placeholder glyphs: identity row, the
 * four-cell ledger strip, the shelf heading, and the two graph lists. Every
 * block carries a size so the loaded page does not reflow into it.
 */
const ProfileLoading = () => (
  <article
    id="profile-skeleton"
    aria-busy="true"
    aria-label="Loading profile"
    className="animate-fade-in space-y-8 font-sans select-none"
  >
    <Skeleton className="h-8 w-40 rounded-pill" />

    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
      <Skeleton className="size-20 shrink-0 rounded-pill sm:size-24" />
      <div className="min-w-0 flex-1 space-y-2.5">
        <Skeleton className="h-7 w-48 rounded-xs" />
        <Skeleton className="h-4 w-64 rounded-xs" />
        <Skeleton className="h-4 w-40 rounded-xs" />
      </div>
      <Skeleton className="h-9 w-28 shrink-0 rounded-control" />
    </div>

    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-4">
      {[0, 1, 2, 3].map((cell) => (
        <div key={cell} className="space-y-2 bg-surface px-4 py-4 sm:px-5 sm:py-5">
          <Skeleton className="h-3 w-14 rounded-xs" />
          <Skeleton className="h-6 w-20 rounded-xs" />
          <Skeleton className="h-3 w-16 rounded-xs" />
        </div>
      ))}
    </div>

    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-32 rounded-xs" />
        <Skeleton className="h-3 w-16 rounded-xs" />
      </div>
      <div className="flex items-center justify-between gap-3 border-b border-line pb-2">
        <div className="flex gap-5">
          <Skeleton className="h-8 w-20 rounded-xs" />
          <Skeleton className="h-8 w-16 rounded-xs" />
        </div>
        <Skeleton className="h-9 w-32 rounded-control" />
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((card) => (
          <li key={card} className="space-y-2.5">
            <Skeleton className="aspect-2/3 w-full rounded-card" />
            <Skeleton className="h-3 w-4/5 rounded-xs" />
            <Skeleton className="h-3 w-1/3 rounded-xs" />
          </li>
        ))}
      </ul>
    </div>

    <div className="grid gap-8 border-t border-line pt-8 lg:grid-cols-2">
      {[0, 1].map((list) => (
        <div key={list} className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-4 w-24 rounded-xs" />
            <Skeleton className="h-3 w-6 rounded-xs" />
          </div>
          <Skeleton className="h-28 w-full rounded-card" />
        </div>
      ))}
    </div>
  </article>
);

export default ProfileLoading;
