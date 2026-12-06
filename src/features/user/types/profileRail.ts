import type { LibraryAccess } from '@/features/user/types/libraryAccess';
import type { FollowState } from '@/features/user/types/follow';
import type { ProfileView } from '@/features/user/types/profileView';
import type { ProfileGraphCounts } from '@/features/user/types/profileGraph';
import type { ProfileGraphPreview } from '@/features/user/types/profileGraphPreview';
import type { FollowDrawerTab } from '@/shared/types/drawer';

/** The four counted facts the rail shows, already formatted for display. */
export type ProfileRailStats = {
  films: string;
  series: string;
  episodes: string;
  watched: string;
};

export type ProfileRailProps = {
  profile: ProfileView;
  /** Counted from the shelf; only rendered when the viewer may see it. */
  stats: ProfileRailStats;
  followState: FollowState;
  isOwner: boolean;
  libraryAccess: LibraryAccess;
  /** The two counts and the hrefs their rows open. */
  graph: ProfileGraphCounts;
  /** Up to four faces per direction, for the Community rows. */
  graphPreview: ProfileGraphPreview;
  /**
   * Opens the list in a drawer instead of navigating. Optional: without it the rows
   * are links to the routes, which remain the only linkable version of these lists.
   */
  onOpenGraph?: (tab: FollowDrawerTab) => void;
  /** When the account joined, already formatted for display. */
  joinedLabel: string;
};

/** One Community row in the rail: a direction, its count, and how to open it. */
export type GraphRowProps = {
  tab: FollowDrawerTab;
  /** The route, used whenever no drawer handler is supplied. */
  href: string;
  faces: ProfileGraphPreview['followers'];
  count: number;
  /** "follower" / "followers" / "following" — pluralised by the caller. */
  noun: string;
  onOpen?: (tab: FollowDrawerTab) => void;
};
