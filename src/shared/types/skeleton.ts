import type { ReactNode } from 'react';
import type { SKELETON_RADII } from '@/shared/constants/skeleton';

/**
 * A loading placeholder block.
 *
 * `height` / `minHeight` are numbers rather than classes on purpose: a skeleton is
 * the one component whose job is an exact box model, and a numeric height cannot be
 * silently dropped the way an unregistered utility class can — Tailwind v4 emits
 * nothing for a token it cannot resolve, which turns a stub into an invisible 0px
 * block and makes the comparison against the real page vacuous.
 */
export type SkeletonRadius = (typeof SKELETON_RADII)[number];

export type SkeletonProps = {
  className?: string;
  children?: ReactNode;
  /** Rendered height in px. */
  height?: number;
  /** Rendered minimum height in px, for a block that may grow. */
  minHeight?: number;
  /**
   * The box's corner. A stub that stands in for a control has to carry that
   * control's radius — a pill stub under a `rounded-control` button is a visible
   * mismatch while the page loads. `className` cannot express it on its own: two
   * radius utilities resolve by Tailwind's sort order, not by attribute order.
   */
  radius?: SkeletonRadius;
};
