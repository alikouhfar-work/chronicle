'use client';

import { IconLoader2 } from '@tabler/icons-react';
import { clsx } from 'clsx';
import type { IconButtonProps } from '@/shared/types/button';

/**
 * The icon-only control: square, no label in the box, and `aria-label` required by
 * the prop type so it can never ship unnamed.
 *
 * It is the same primitive as `Button` (`.btn` + a variant/tone), sized by
 * `.btn--icon-*` so width and height are one value. 28px is the dense size for
 * inside a row; 32px is the page-toolbar size; 40px is the standalone control.
 */
export const IconButton = ({
  icon,
  variant = 'ghost',
  tone = 'neutral',
  size = 'md',
  loading = false,
  className,
  disabled,
  ...rest
}: IconButtonProps) => (
  <button
    {...rest}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={clsx(
      'btn',
      `btn--${variant}`,
      `btn--${tone}`,
      `btn--icon-${size}`,
      className,
    )}
  >
    {loading ? (
      <IconLoader2 size={14} className="animate-spin motion-reduce:animate-none" aria-hidden />
    ) : (
      icon
    )}
  </button>
);
