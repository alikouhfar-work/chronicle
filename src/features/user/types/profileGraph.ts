import type { FollowListEntry, FollowListKind } from '@/features/user/types/followList';

/**
 * The two counts, and the addresses their full lists live at.
 *
 * A dedicated route rather than an on-page section, for two reasons the old
 * design ran into: a `#fragment` on this page does not scroll (the router applies
 * the hash before a `force-dynamic` route streams, so the target is not in the DOM
 * yet), and printing two full lists under the shelf doubles the page and lets the
 * two copies drift. The paths are built here so the rail and the routes cannot
 * disagree about them.
 */
export type ProfileGraphCounts = {
  followers: number;
  following: number;
  followersHref: string;
  followingHref: string;
};

/** Props for one direction's full-list page. */
export type ProfileGraphPageProps = {
  kind: FollowListKind;
  handle: string;
  displayName: string;
  counts: ProfileGraphCounts;
  entries: FollowListEntry[];
  isOwner: boolean;
  viewerId: string | null;
};
