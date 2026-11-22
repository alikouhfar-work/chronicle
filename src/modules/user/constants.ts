import { IconUserCheck, IconUserPlus, IconUsers } from '@tabler/icons-react';
import type {
  FollowListCopy,
  FollowListKind,
  FollowSummaryRow,
} from '@/modules/user/types/followList';

/**
 * Copy per direction. Runtime values, so they live here rather than in
 * `types/followList.ts`, which stays type-only.
 */
export const FOLLOW_LIST_COPY: Record<FollowListKind, FollowListCopy> = {
  followers: {
    label: 'Followers',
    emptyTitle: 'No followers yet',
    emptyOwn: 'When people follow you, they appear here.',
    emptyOther: 'Nobody follows this account yet.',
    icon: IconUsers,
  },
  following: {
    label: 'Following',
    emptyTitle: 'Not following anyone yet',
    emptyOwn: 'Accounts you follow appear here.',
    emptyOther: 'This account does not follow anyone yet.',
    icon: IconUserPlus,
  },
};

/** An account's library is refused for one of two reasons; the copy is static. */
export const PROFILE_DENIED_COPY: Record<'private' | 'followers-only', string> = {
  'followers-only': 'Follow this account to see what they are watching.',
  private: 'This account keeps its library private.',
};

/** How many rows a collapsed list shows before the "Show all" control. */
export const FOLLOW_LIST_COLLAPSED_ROWS = 6;

/** The two directions, in the order the settings summary shows them. */
export const FOLLOW_SUMMARY_ROWS: readonly FollowSummaryRow[] = [
  { id: 'followers', label: 'Followers', icon: IconUsers },
  { id: 'following', label: 'Following', icon: IconUserCheck },
];
