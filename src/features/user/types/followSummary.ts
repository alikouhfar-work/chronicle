import type { FollowCounts } from '@/features/user/types/follow';

/**
 * Your own graph, as the profile settings page summarises it. The counts are
 * public information already; the link target is the only reason the handle
 * matters here (both lists live on `/user/<handle>`).
 */
export type FollowSummaryProps = {
  username: string | null;
  counts: FollowCounts;
};
