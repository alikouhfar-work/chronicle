import { Skeleton } from '@/shared/ui/Skeleton';
import { SKELETON_RADII } from '@/shared/constants/skeleton';
import { SHOWCASE_SKELETON_RADII } from '@/app/(main)/design-system/constants';

/** The radius axis, which only exists because a stub must match its box. */
export const ShowcaseSkeletonRadii = () => (
  <div className="space-y-2">
    {SHOWCASE_SKELETON_RADII.map((row) => (
      <div key={row.id} className="flex items-center gap-3">
        <Skeleton className="h-8 w-24" radius={row.id} />
        <span className="text-micro text-ink-subtle">{row.label}</span>
      </div>
    ))}
    <p className="text-micro text-ink-subtle">
      The gallery test compares these against SKELETON_RADII ({SKELETON_RADII.join(' / ')}).
    </p>
  </div>
);
