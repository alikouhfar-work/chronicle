import type { FollowState } from '@/modules/user/types/follow';
import type { LibraryAccess } from '@/modules/user/types/libraryAccess';
import type { ProfileView } from '@/modules/user/types/profileView';

export type ProfileIdentityProps = {
  profile: ProfileView;
  followState: FollowState;
  /** Only the owner sees the edit affordance and the "You" marker. */
  isOwner: boolean;
  libraryAccess: LibraryAccess;
};
