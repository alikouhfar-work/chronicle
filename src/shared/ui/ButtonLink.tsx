import Link from 'next/link';
import { clsx } from 'clsx';
import type { ButtonLinkProps } from '@/shared/types/buttonLink';

/**
 * The anchor half of `Button`: same variant × tone × size axes and the same `.btn`
 * recipe, rendered as a Next `<Link>` so navigation keeps its browser semantics.
 *
 * There is no `loading` state — a link that is waiting is a disabled control, which
 * this is not.
 */
export const ButtonLink = ({
  variant = 'solid',
  tone = 'accent',
  size = 'md',
  icon,
  iconPosition = 'start',
  fullWidth = false,
  className,
  children,
  ...rest
}: ButtonLinkProps) => (
  <Link
    {...rest}
    className={clsx(
      'btn',
      `btn--${variant}`,
      `btn--${tone}`,
      variant !== 'link' && `btn--${size}`,
      fullWidth && 'w-full',
      className,
    )}
  >
    {icon && iconPosition === 'start' ? icon : null}
    {children}
    {icon && iconPosition === 'end' ? icon : null}
  </Link>
);
