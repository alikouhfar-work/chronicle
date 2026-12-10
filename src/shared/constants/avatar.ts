import type { AvatarSize } from '@/shared/types/avatar';

/** The avatar size steps: the sheet's rail, community stacks and activity rows. */
export const AVATAR_SIZE_CLASS: Record<AvatarSize, string> = {
  sm: 'size-7 text-micro',
  md: 'size-9 text-micro',
  lg: 'size-14 text-base',
  xl: 'size-16 text-xl',
};
