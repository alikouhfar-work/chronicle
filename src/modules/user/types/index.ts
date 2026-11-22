export type { ProfileSummary } from './profileSummary';
export type { PublicProfile } from './publicProfile';
export type { FollowCounts, FollowState, ToggleFollowResult } from './follow';
export type { ProfileLibrary, ProfileLibraryItem, ProfileLibraryVisibility } from './profileLibrary';

export type UsernameState = {
  success: boolean;
  error?: string;
};

export type PublicUser = {
  id: string;
  username: string | null;
  name: string | null;
  image: string | null;
};
