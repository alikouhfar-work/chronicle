import { clsx } from 'clsx';
import type { SkeletonProps, SkeletonRadius } from '@/shared/types/skeleton';

const RADIUS: Record<SkeletonRadius, string> = {
  xs: 'rounded-xs',
  control: 'rounded-control',
  pill: 'rounded-pill',
  none: 'rounded-none',
};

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
      className={clsx('animate-pulse bg-surface-raised', RADIUS[radius], className)}
      style={height === undefined && minHeight === undefined ? undefined : { height, minHeight }}
    >
      {children}
    </div>
  );
};
