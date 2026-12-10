import { clsx } from 'clsx';
import { SKELETON_RADIUS_CLASS } from '@/shared/constants/skeleton';
import type { SkeletonProps } from '@/shared/types/skeleton';

export const Skeleton = ({
  className,
  children,
  height,
  minHeight,
  radius = 'xs',
}: SkeletonProps) => {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'animate-pulse bg-surface-raised',
        SKELETON_RADIUS_CLASS[radius],
        className,
      )}
      style={height === undefined && minHeight === undefined ? undefined : { height, minHeight }}
    >
      {children}
    </div>
  );
};
