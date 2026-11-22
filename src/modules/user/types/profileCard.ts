import type { FollowState } from '@/modules/user/types/follow';
import type { ProfileLibraryVisibility } from '@/modules/user/types/profileLibrary';
import type { PublicProfile } from '@/modules/user/types/publicProfile';

export type LibraryAccess = 'granted' | 'followers-only' | 'private';

export type ProfileCardProps = {
  profile: Omit<PublicProfile, 'libraryVisibility'> & {
    libraryVisibility: ProfileLibraryVisibility;
  };
  followState: FollowState;
  /** Only the owner may change what they share. */
  isOwner: boolean;
  libraryAccess: LibraryAccess;
};
