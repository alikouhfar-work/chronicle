import type { ProfileLibraryVisibility } from '@/modules/user/types/profileLibrary';

export type ProfileSummary = {
  username: string | null;
  name: string | null;
  email: string;
  image: string | null;
  /** App value, mapped in the service so settings need not know the DB enum. */
  libraryVisibility: ProfileLibraryVisibility;
};
