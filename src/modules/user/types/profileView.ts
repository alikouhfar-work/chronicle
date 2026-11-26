import type { PublicProfile } from '@/modules/user/types/publicProfile';
import type { ProfileLibraryVisibility } from '@/modules/user/types/profileLibrary';

/**
 * A public profile with the DB visibility enum translated to the app value.
 * The mapping happens once, in the page, so no component has to know that
 * Prisma returns `FOLLOWERS` while the UI speaks `followers`.
 */
export type ProfileView = Omit<PublicProfile, 'libraryVisibility'> & {
  libraryVisibility: ProfileLibraryVisibility;
};
