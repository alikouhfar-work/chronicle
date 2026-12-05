import type { ProfileLibraryVisibility } from '@/features/user/types/profileLibrary';

/** `cards` explains each option; `segmented` is the compact owner strip. */
export type ProfileVisibilityVariant = 'cards' | 'segmented';

export type ProfileVisibilityFormProps = {
  value: ProfileLibraryVisibility;
  variant?: ProfileVisibilityVariant;
};
