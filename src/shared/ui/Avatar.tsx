import type { AvatarProps } from '@/shared/types/avatar';

/**
 * The one place a user/person picture is rendered: the image when there is one,
 * a monogram tile otherwise. Never a broken `<img>` for a missing portrait.
 */
export const Avatar = ({ name, image, size = 'md', className }: AvatarProps) => {
  const dimensions = {
    sm: 'size-7 text-micro',
    md: 'size-9 text-micro',
    lg: 'size-14 text-base',
    xl: 'size-16 text-xl',
  }[size];

  const monogram = (name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase();

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt=""
        referrerPolicy="no-referrer"
        className={`${dimensions} shrink-0 rounded-pill border border-line object-cover ${className ?? ''}`}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={`${dimensions} flex shrink-0 items-center justify-center rounded-pill border border-accent-line bg-accent-bright/15 font-bold text-accent-ink ${className ?? ''}`}
    >
      {monogram || '?'}
    </span>
  );
};
