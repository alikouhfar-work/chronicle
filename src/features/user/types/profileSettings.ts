import type { ReactNode } from 'react';
import type { ProfileLibraryVisibility } from '@/features/user/types/profileLibrary';
import type { ProfileGraphPreview } from '@/features/user/types/profileGraphPreview';
import type { FollowDrawerTab } from '@/shared/types/drawer';

/** The identity panel at the top of the settings page. */
export type ProfileSettingsIdentityProps = {
  displayName: string;
  email: string;
  username: string | null;
  image: string | null;
  visibility: ProfileLibraryVisibility;
  createdAt: Date;
  /** Total tracked titles, for the identity chips. */
  titleCount: number;
};

/** The four decisions the index lists, in reading order. */
export type ProfileSettingsIndexEntry = {
  id: string;
  index: string;
  label: string;
  active?: boolean;
};

/** A counted row the graph card renders: one direction of the follow graph. */
export type ProfileSettingsGraphRow = {
  id: 'followers' | 'following';
  label: string;
  hint: string;
  count: number;
  /** Null while the account has no handle — there is no list to open yet. */
  href: string | null;
};

/** One figure in the masthead's right-aligned row. */
export type ProfileSettingsFigure = {
  label: string;
  value: string;
};

/** The Document direction's identity band above the numbered sections. */
export type ProfileSettingsMastheadProps = {
  displayName: string;
  username: string | null;
  image: string | null;
  visibility: ProfileLibraryVisibility;
  createdAt: Date;
  figures: ProfileSettingsFigure[];
  /**
   * The portrait, composed by the page so the masthead stays server-only. The
   * form owns the image itself (it is the control), so when this is passed the
   * masthead does not draw an `Avatar` of its own.
   */
  portrait?: ReactNode;
};

/** The portrait form: the avatar itself is the control that opens it. */
export type ProfileSettingsAvatarFormProps = {
  name: string;
  image: string | null;
};

/** The 1:1 crop step, before the blob is uploaded. */
export type ProfileSettingsAvatarCropProps = {
  file: File;
  /** True while the cropped blob is uploading: both buttons lock. */
  pending?: boolean;
  onCancel: () => void;
  onConfirm: (blob: Blob) => void;
};

/** One OAuth provider row the session card renders. */
export type ProfileSignInProvider = {
  id: string;
  label: string;
};

/** What the session card needs to state how this account signs in. */
export type ProfileSettingsSessionProps = {
  email: string;
  providers: ProfileSignInProvider[];
  hasPassword: boolean;
};

/** One numbered settings row: a label column and a control column. */
export type ProfileSettingsSectionProps = {
  id: string;
  index: string;
  title: string;
  description: string;
  children: ReactNode;
};

/** The graph card: both rows plus the faces that make the counts legible. */
export type ProfileSettingsGraphProps = {
  rows: ProfileSettingsGraphRow[];
  hasHandle: boolean;
  preview: ProfileGraphPreview;
  /**
   * Opens the list in the drawer. Optional because the row still has a real address
   * for anything that cannot render a portal; when absent the rows stay links.
   */
  onOpen?: (tab: FollowDrawerTab) => void;
};
