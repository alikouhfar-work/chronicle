import type { IconComponent } from '@/shared/types/icon';
import type { PublicUser } from '@/features/user/types';

/** One row in the followers/following lists. */
export type FollowListEntry = PublicUser & {
  /** True when the signed-in viewer follows this person (or they follow them). */
  isFollowed: boolean;
  /** When the edge was created, for the "newest first" ordering. */
  followedAt: Date;
};

export type FollowListKind = 'followers' | 'following';

export type FollowListProps = {
  kind: FollowListKind;
  entries: FollowListEntry[];
  /**
   * On your own "Following" list every row is by definition someone you follow,
   * so the badge would be tautological — the component hides it there. On your
   * own "Followers" list it is useful: it marks the accounts you follow back.
   */
  isOwner?: boolean;
};

/** Static copy and the empty-state icon for one direction of the graph. */
export type FollowListCopy = {
  label: string;
  emptyTitle: string;
  emptyOwn: string;
  emptyOther: string;
  icon: IconComponent;
};

/** One line of the settings summary: a direction, its label, and its icon. */
export type FollowSummaryRow = {
  id: FollowListKind;
  label: string;
  icon: IconComponent;
};
