import type { LibraryVisibility } from '../../../../generated/prisma/enums';
import type { ProfileLibraryVisibility } from '@/features/user/types/profileLibrary';

/**
 * The DB enum returns Prisma names (`FOLLOWERS`), the app speaks lower-case
 * values (`followers`) — the same split as `APP_MEDIA_TYPE`, kept in one place
 * so a new option cannot be added to one side only.
 */
export const VISIBILITY_FROM_DB: Record<LibraryVisibility, ProfileLibraryVisibility> = {
  PUBLIC: 'public',
  FOLLOWERS: 'followers',
  PRIVATE: 'private',
};

export const VISIBILITY_TO_DB: Record<ProfileLibraryVisibility, LibraryVisibility> = {
  public: 'PUBLIC',
  followers: 'FOLLOWERS',
  private: 'PRIVATE',
};
