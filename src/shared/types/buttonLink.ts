import type { ComponentProps, ReactNode } from 'react';
import type Link from 'next/link';
import type { ButtonSize, ButtonTone, ButtonVariant } from '@/shared/types/button';

/**
 * Navigation that looks like a button.
 *
 * A `<Link>` is an address, not an action, so it cannot be `Button` (which is a
 * `<button>` and would lose middle-click, open-in-new-tab and the router). This is
 * the same `.btn` recipe on the anchor, so a "Sign in" link and a "Save" button sit
 * on one scale instead of the retired `.apple-pill-btn` pill.
 */
export type ButtonLinkProps = Omit<ComponentProps<typeof Link>, 'className'> & {
  variant?: ButtonVariant;
  tone?: ButtonTone;
  size?: ButtonSize;
  icon?: ReactNode;
  iconPosition?: 'start' | 'end';
  fullWidth?: boolean;
  className?: string;
};
