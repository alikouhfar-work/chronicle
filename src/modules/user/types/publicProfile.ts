import type { LibraryVisibility } from '../../../../generated/prisma/enums';

/**
 * A profile as anyone signed in may see it: handle, display name, avatar, how
 * many people follow it, and how much of its library it shares. Never `email`.
 */
export type PublicProfile = {
  id: string;
  username: string;
  name: string | null;
  image: string | null;
  libraryVisibility: LibraryVisibility;
  createdAt: Date;
};
