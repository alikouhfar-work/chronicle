'use client';

import { IconLoader2 } from '@tabler/icons-react';
import { clsx } from 'clsx';
import type { ButtonProps } from '@/shared/types/button';

/**
 * The one button.
 *
 * Three axes, because the old surfaces were re-deriving them from utility strings:
 * `variant` (solid / outline / soft / ghost / link) × `tone` (accent / neutral /
 * danger) × `size`. The recipe lives in `@layer components` (`.btn*` in
 * `globals.css`) so a caller's `className` can still override layout — the same
 * contract as `Input`, and for the same measured reason.
 *
 * A pill is not a variant: `rounded-control` is the button shape. Icon-only
 * controls use `IconButton`, which is the same primitive at a square size.
 */
export const Button = ({
  variant = 'solid',
  tone = 'accent',
  size = 'md',
  icon,
  iconPosition = 'start',
  loading = false,
  fullWidth = false,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) => (
  <button
    {...rest}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={clsx(
      'btn',
      `btn--${variant}`,
      `btn--${tone}`,
      variant !== 'link' && `btn--${size}`,
      fullWidth && 'w-full',
      className,
    )}
  >
    {loading ? (
      <IconLoader2 size={14} className="animate-spin motion-reduce:animate-none" aria-hidden />
    ) : icon && iconPosition === 'start' ? (
      icon
    ) : null}
    {children}
    {!loading && icon && iconPosition === 'end' ? icon : null}
  </button>
);
