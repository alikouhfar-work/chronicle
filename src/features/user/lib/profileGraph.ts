import type { FollowCounts } from '@/features/user/types/follow';
import type { ProfileGraphCounts } from '@/features/user/types/profileGraph';

/**
 * One place that knows the address of a profile's follower lists.
 *
 * The rail links here and the routes below read the same builder, so a handle
 * rename cannot leave a dead link behind and the two directions cannot get their
 * paths transposed — which is exactly the class of bug the old `#followers`
 * fragment hid, because a fragment that does nothing looks like a link.
 */
export const profileGraphHref = (handle: string, kind: 'followers' | 'following'): string =>
  `/user/${encodeURIComponent(handle)}/${kind}`;

export const buildProfileGraphCounts = (
  handle: string,
  counts: FollowCounts,
): ProfileGraphCounts => ({
  followers: counts.followers,
  following: counts.following,
  followersHref: profileGraphHref(handle, 'followers'),
  followingHref: profileGraphHref(handle, 'following'),
});
