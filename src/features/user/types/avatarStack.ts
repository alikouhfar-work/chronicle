import type { AvatarSize } from '@/shared/types/avatar';
import type { ProfileGraphPreviewPerson } from '@/features/user/types/profileGraphPreview';

export type AvatarStackProps = {
  people: ProfileGraphPreviewPerson[];
  size?: AvatarSize;
};
