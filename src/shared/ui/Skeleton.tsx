import { clsx } from 'clsx';
import type { SkeletonProps } from '@/shared/types/skeleton';

export const Skeleton = ({ className, children, height, minHeight }: SkeletonProps) => {
  return (
    <div
      aria-hidden="true"
      className={clsx('animate-pulse rounded-xs bg-surface-raised', className)}
      style={height === undefined && minHeight === undefined ? undefined : { height, minHeight }}
    >
      {children}
    </div>
  );
};
