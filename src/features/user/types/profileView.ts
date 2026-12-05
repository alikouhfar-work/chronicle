import type { PublicProfile } from '@/features/user/types/publicProfile';
import type { ProfileLibraryVisibility } from '@/features/user/types/profileLibrary';

/**
 * A public profile with the DB visibility enum translated to the app value.
 * The mapping happens once, in the page, so no component has to know that
 * Prisma returns `FOLLOWERS` while the UI speaks `followers`.
 */
export type ProfileView = Omit<PublicProfile, 'libraryVisibility'> & {
  libraryVisibility: ProfileLibraryVisibility;
};
