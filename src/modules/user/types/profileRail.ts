import type { LibraryAccess } from '@/modules/user/types/libraryAccess';
import type { FollowState } from '@/modules/user/types/follow';
import type { ProfileView } from '@/modules/user/types/profileView';
import type { ProfileGraphCounts } from '@/modules/user/types/profileGraph';
import type { ProfileGraphPreview } from '@/modules/user/types/profileGraphPreview';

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
  /** When the account joined, already formatted for display. */
  joinedLabel: string;
};
