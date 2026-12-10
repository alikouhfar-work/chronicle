import type { ProfileSettingsGraphProps } from '@/features/user/types/profileSettings';

/** The settings graph card together with the drawer its rows open. */
export type ProfileSettingsGraphPanelProps = ProfileSettingsGraphProps & {
  /** The handle the drawer reads. Null renders the rows as plain counts. */
  handle: string | null;
  /** The viewer is this account on the settings page. */
  displayName?: string | null;
  avatarUrl?: string | null;
};
