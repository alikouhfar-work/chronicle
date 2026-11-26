import { IconUserCheck, IconUserPlus, IconUsers } from '@tabler/icons-react';
import type {
  FollowListCopy,
  FollowListKind,
  FollowSummaryRow,
} from '@/modules/user/types/followList';
import type { ProfileLibrarySortOption } from '@/modules/user/types/profileLibrarySort';
import type { ProfileStatRow } from '@/modules/user/types/profileStats';
import type { ProfileLibraryVisibility } from '@/modules/user/types/profileLibrary';
import type { LibraryAccess } from '@/modules/user/types/libraryAccess';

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

/**
 * The ledger strip's four cells, in reading order: what they collect, how much
 * of it they finished, and how long it took. Counts before time on purpose —
 * time is the least comparable number between two accounts.
 */
export const PROFILE_STAT_ROWS: readonly ProfileStatRow[] = [
  { id: 'films', label: 'Films' },
  { id: 'series', label: 'Series' },
  { id: 'episodes', label: 'Episodes' },
  { id: 'time', label: 'Watched' },
];

/** Visibility, phrased from the owner's side: who is allowed to read the shelf. */
export const VISIBILITY_COPY: Record<
  ProfileLibraryVisibility,
  { label: string; short: string; description: string }
> = {
  public: {
    label: 'Everyone',
    short: 'Public library',
    description: 'Anyone signed in can browse this shelf.',
  },
  followers: {
    label: 'Followers',
    short: 'Followers only',
    description: 'Only accounts that follow this profile can browse the shelf.',
  },
  private: {
    label: 'Only me',
    short: 'Private library',
    description: 'The shelf is visible to the owner alone.',
  },
};

/** The identity block's one-line access pill. */
export const LIBRARY_ACCESS_COPY: Record<LibraryAccess, string> = {
  granted: 'Library shared',
  'followers-only': 'Followers only',
  private: 'Private library',
};

/** Ordering options for the shelf. `recent` is the order the server returns. */
export const PROFILE_LIBRARY_SORT_OPTIONS: readonly ProfileLibrarySortOption[] = [
  { id: 'recent', label: 'Recently added' },
  { id: 'rating', label: 'Highest rated' },
  { id: 'title', label: 'Title A–Z' },
];

/** Empty-shelf copy per tab, in the third person so it reads on anyone's page. */
export const PROFILE_LIBRARY_EMPTY_COPY = {
  shows: {
    title: 'No series shared',
    description: 'Nothing is tracked on this shelf yet.',
  },
  movies: {
    title: 'No films shared',
    description: 'Nothing is tracked on this shelf yet.',
  },
} as const;

/** Settings page section headings. Constants, not JSX: the page composes them. */
export const PROFILE_SETTINGS_COPY = {
  pageTitle: 'Profile',
  pageDescription:
    'Your handle is how other people mention you in reviews. Your library settings decide what they can see.',
  emailNote:
    'Your email is never shown on reviews, mentions, or notifications — only your display name, handle, and avatar.',
} as const;
