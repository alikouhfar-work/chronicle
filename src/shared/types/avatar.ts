export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

export type AvatarProps = {
  name: string | null;
  image: string | null;
  size?: AvatarSize;
  className?: string;
};
