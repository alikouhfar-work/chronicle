export { SignOutButton } from './components/SignOutButton';
export { UsernameForm } from './components/UsernameForm';
export type { PublicUser, UsernameState } from './types';
export { publicUserSelect } from './lib/publicUser';

/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Everything below is what code OUTSIDE `src/features/user/` may import; this file
 * is the only legal entry point, and calling code must never deep-import an internal
 * file. The list was derived from real call sites, so it is the exported capability
 * set rather than the whole module, and internals stay unexported on purpose. Add a
 * re-export here only when a genuine external consumer needs it.
 */
export { ProfileActivity } from './components/ProfileActivity';
export { ProfileGraphPage } from './components/ProfileGraphPage';
export { ProfileLibraryTabs } from './components/ProfileLibraryTabs';
export { FollowDrawer } from './components/FollowDrawer';
export { ProfileRail } from './components/ProfileRail';
export { ProfileRailWithDrawer } from './components/ProfileRailWithDrawer';
export { ProfileSettingsGraph } from './components/ProfileSettingsGraph';
export { ProfileSettingsAvatarForm } from './components/ProfileSettingsAvatarForm';
export { ProfileSettingsGraphPanel } from './components/ProfileSettingsGraphPanel';
export { ProfileSettingsMasthead } from './components/ProfileSettingsMasthead';
export { ProfileSettingsSection } from './components/ProfileSettingsSection';
export { ProfileSettingsSession } from './components/ProfileSettingsSession';
export { ProfileSplitRail } from './components/ProfileSplitRail';
export { ProfileSpotlight } from './components/ProfileSpotlight';
export { ProfileVisibilityForm } from './components/ProfileVisibilityForm';
export { EMPTY_PROFILE_STATS, PROFILE_DENIED_COPY, PROFILE_SETTINGS_COPY } from './constants';
export { formatJoinedLabel, formatMemberFor } from './lib/formatJoinedLabel';
export { VISIBILITY_FROM_DB } from './lib/libraryVisibility';
export { parseUserSearchQuery } from './lib/parseUserSearchQuery';
export { buildProfileGraphCounts, profileGraphHref } from './lib/profileGraph';
export { buildRailStats } from './lib/railStats';
export { consumeSearchLimit } from './lib/searchRateLimit';
export type { LibraryAccess } from './types/libraryAccess';
export type { ProfileGraphRouteProps } from './types/profileGraphRoute';
export type { ProfilePageProps } from './types/profilePage';
export type { ProfileSettingsFigure, ProfileSettingsGraphRow } from './types/profileSettings';
export { resetSearchRateLimit } from './lib/searchRateLimit';
export { searchUsers } from './actions/searchUsers';
export type { SearchUsersResult, UserSearchRow } from './types/searchUsers';
