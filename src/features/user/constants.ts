import {
  IconDeviceTv,
  IconGlobe,
  IconLock,
  IconMovie,
  IconUserCheck,
  IconUserPlus,
  IconUsers,
} from '@tabler/icons-react';
import { CONFIRM_CLOSE_ANIMATION_MS } from '@/shared/constants/confirmDialog';
import type { UsernameState } from '@/features/user/types';
import type {
  FollowListCopy,
  FollowListKind,
  FollowSummaryRow,
} from '@/features/user/types/followList';
import type { ProfileLibrarySortOption } from '@/features/user/types/profileLibrarySort';
import type { ProfileStatRow } from '@/features/user/types/profileStats';
import type { ProfileLibraryVisibility } from '@/features/user/types/profileLibrary';
import type { LibraryAccess } from '@/features/user/types/libraryAccess';
import type { ProfileLibraryTab } from '@/features/user/types/profileLibraryTabs';

/** Copy per direction. Runtime values, so they live here rather than in
 * `types/followList.ts`, which stays type-only. */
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

/**
 * The two follow-graph pages' headings. Each one exists because the profile's
 * rail shows counts only — see `ProfileGraphPage`.
 */
export const PROFILE_GRAPH_COPY: Record<
  FollowListKind,
  { title: string; description: string }
> = {
  followers: {
    title: 'Followers',
    description: 'Accounts that follow this profile',
  },
  following: {
    title: 'Following',
    description: 'Accounts this profile follows',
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

/**
 * Visibility, phrased from the owner's side: who is allowed to read the shelf.
 *
 * `label` is the word the control offers ("Everyone"), `short` is the state as the
 * owner sees it reflected back ("Public library"). They are intentionally different
 * strings describing the same choice: one is a decision, the other is a status. The
 * pair is used together — an option and its confirmation chip — so a state and its
 * control never read as two different settings.
 */
export const VISIBILITY_COPY: Record<
  ProfileLibraryVisibility,
  {
    /** The option's name, for the settings radio rows. */
    label: string;
    /** A two-or-three-word state, for a pill or the rail's Access block. */
    short: string;
    /** The full sentence, for the rail where there is room for it. */
    description: string;
    /**
     * A short sentence for the settings rows, which sit in a 560px column beside
     * a label and wrap to three lines if given the long form. Kept separate so
     * shortening *this* cannot silently reflow the profile rail — it did once.
     */
    option: string;
  }
> = {
  public: {
    label: 'Everyone',
    short: 'Public',
    description: 'Anyone signed in can browse the shelf.',
    option: 'Anyone signed in can browse the shelf.',
  },
  followers: {
    label: 'Followers',
    short: 'Followers only',
    description: 'Only accounts that follow this profile can browse the shelf.',
    option: 'Only accounts that follow you can browse the shelf.',
  },
  private: {
    label: 'Only me',
    short: 'Private',
    description: 'The shelf is visible to the owner alone.',
    option: 'The shelf stays visible to you alone.',
  },
};

/**
 * The status chip on a shelf poster.
 *
 * Keyed by the raw `TrackedStatus` enum name (the Prisma client returns
 * uppercase), so an unknown value falls through to no chip rather than printing
 * an enum. `tone` is the chip's text colour and the dot inherits it with
 * `bg-current` — one class drives both, which is why there is no separate dot
 * colour.
 */
export const PROFILE_STATUS_COPY: Record<string, { label: string; tone: string }> = {
  COMPLETED: { label: 'Completed', tone: 'text-success' },
  WATCHING: { label: 'Watching', tone: 'text-accent-ink' },
  PLAN_TO_WATCH: { label: 'Planned', tone: 'text-info' },
  DROPPED: { label: 'Dropped', tone: 'text-danger' },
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

/** The avatar crop's visible square, in CSS pixels. */
export const AVATAR_CROP_VIEW = 256;

/** The stored portrait's edge, in pixels: 2× the largest place one is drawn. */
export const AVATAR_CROP_OUTPUT = 512;

/** The largest source image the portrait form accepts, in bytes. */
export const AVATAR_MAX_SOURCE_BYTES = 4 * 1024 * 1024;

/** How long the remove confirmation outlives the click, matching `ConfirmDialog`. */
export const AVATAR_CLOSE_ANIMATION_MS = CONFIRM_CLOSE_ANIMATION_MS;

/** The idle result before the username action has run. */
export const USERNAME_INITIAL_STATE: UsernameState = { success: false };

/** Settings page section headings. Constants, not JSX: the page composes them. */
export const PROFILE_SETTINGS_COPY = {
  /** The sheet's eyebrow above the page title. */
  eyebrow: 'Account settings',
  pageTitle: 'Profile',
  pageDescription:
    'Your handle is how people mention you in reviews. Your library settings decide what they can see.',
  /** The one page-level action, which needs the handle to be a real link. */
  viewProfile: 'View public profile',
  emailNote:
    'Your email never appears on reviews, mentions or notifications — only your name, handle and avatar.',
  /** The document's closing note, shorter than the session card's. */
  footnote: 'Your email is never shown on reviews, mentions or notifications.',
  /** Portrait controls, on the portrait itself rather than in a row below it. */
  avatar: {
    add: 'Add photo',
    change: 'Change photo',
    replace: 'Upload a new photo',
    remove: 'Remove photo',
    menuLabel: 'Profile photo options',
    hint: 'Drag to move · slide to zoom',
    cropTitle: 'Position your photo',
    cropBody: 'Drag to move, pinch or slide to zoom. The square becomes your portrait.',
    usePhoto: 'Use photo',
    uploading: 'Uploading…',
    success: 'Portrait updated.',
    removed: 'Portrait removed — your monogram is back.',
    confirmTitle: 'Remove your photo?',
    confirmBody: 'The portrait is deleted and your monogram takes its place. Upload another any time.',
  },
  /** The session row's sign-in provenance (OAuth is visible, not inferred). */
  signIn: {
    label: 'Sign-in method',
    password: 'Email & password',
    oauthOnly: 'OAuth is the only way into this account.',
    oauthAndPassword: 'This account also has a password.',
    passwordOnly: 'Signing in with the email address on this account.',
  },
} as const;

/**
 * The zero row, used when the viewer may not see the shelf.
 *
 * The rail hides its figures behind the same gate as the shelf, so a refused
 * library passes this instead of a hand-written object literal at the call site —
 * one shape, and no second place to forget a field when `ProfileStats` grows.
 */
export const EMPTY_PROFILE_STATS = {
  filmCount: 0,
  seriesCount: 0,
  completedTitles: 0,
  inProgressSeries: 0,
  episodesWatched: 0,
  minutesWatched: 0,
  averageRating: null,
  ratedFilms: 0,
} as const satisfies import('@/features/user/types/profileStats').ProfileStats;

/**
 * The four decisions the settings page makes, in reading order.
 *
 * This table is the single source for the index, the card numbering and each
 * card's anchor, so a renamed section cannot leave the index pointing at an id
 * that no longer exists.
 */
export const PROFILE_SETTINGS_SECTIONS = [
  { id: 'handle', index: '01', label: 'Public handle' },
  { id: 'visibility', index: '02', label: 'Library visibility' },
  { id: 'graph', index: '03', label: 'Followers & following' },
  { id: 'session', index: '04', label: 'Session' },
] as const;

/**
 * Four is the sheet's cap on a face stack: the portraits overlap by 8px, so a
 * fifth face is unreadable at 296px of rail. It is a preview, never a count —
 * `getFollowState` owns the number.
 */
export const GRAPH_PREVIEW_LIMIT = 4;

/** One glyph per shelf tab. Runtime icon components, so they belong here. */
export const PROFILE_TAB_ICONS: Record<ProfileLibraryTab, typeof IconMovie> = {
  shows: IconDeviceTv,
  movies: IconMovie,
};

/** One glyph per visibility option, matching the sheet's icon-beside-label treatment. */
export const PROFILE_VISIBILITY_ICONS: Record<ProfileLibraryVisibility, typeof IconGlobe> = {
  public: IconGlobe,
  followers: IconUsers,
  private: IconLock,
};

/** The visibility options in the order they are offered, least to most restricted. */
export const PROFILE_VISIBILITY_OPTIONS: readonly ProfileLibraryVisibility[] = [
  'public',
  'followers',
  'private',
];
