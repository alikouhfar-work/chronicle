import type { ReactNode } from 'react';
import type { ProfileLibraryVisibility } from '@/modules/user/types/profileLibrary';

export type ProfileSettingsSectionProps = {
  id: string;
  title: string;
  description?: string;
  /** Right-aligned header content: a count, a status, or a link. */
  aside?: ReactNode;
  children: ReactNode;
};

export type ProfileSettingsHeaderProps = {
  displayName: string;
  email: string;
  username: string | null;
  image: string | null;
  visibility: ProfileLibraryVisibility;
};
