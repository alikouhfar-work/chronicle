import { Skeleton } from '@/shared/ui/Skeleton';
import type { FollowDrawerSkeletonProps } from '@/features/user/types/followDrawerSkeleton';

/**
 * The drawer's loading state: the same geometry the loaded list will take.
 *
 * Card border, radius, padding, avatar size and both text lines match the real markup,
 * so the panel does not change height when the data lands. A generic spinner would be
 * smaller than the list and make the drawer jump.
 */
export const FollowDrawerSkeleton = ({ rows }: FollowDrawerSkeletonProps) => (
  <div aria-busy="true" aria-label="Loading list" className="space-y-1.5 p-3">
    {[...Array(rows)].map((_, index) => (
      <div
        key={index}
        className="flex min-h-14 items-center gap-3 rounded-control border border-line bg-surface-soft py-2.5 pr-2.5 pl-3"
      >
        <Skeleton className="size-9 shrink-0 rounded-pill" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-3.5 w-28 rounded-xs" />
          <Skeleton className="h-2.5 w-20 rounded-xs" />
        </div>
      </div>
    ))}
  </div>
);
