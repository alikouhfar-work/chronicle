import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import type {
  BUTTON_SIZES,
  BUTTON_TONES,
  BUTTON_VARIANTS,
  ICON_BUTTON_SIZES,
} from '@/shared/constants/button';

/**
 * How the button is filled, in the design system's terms:
 *
 *   - `solid` — a filled control for the one primary action on a surface.
 *   - `outline` — a hairline control with the label carrying the weight.
 *   - `soft` — a translucent fill for a toolbar or a secondary row.
 *   - `ghost` — no resting surface; it appears on hover (icon buttons, row actions).
 *   - `link` — inline text, no box at all.
 */
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

/**
 * What the button is about, not what colour it happens to be:
 * `accent` (the product's one action colour), `neutral` (ink on surface),
 * `danger` (destructive).
 */
export type ButtonTone = (typeof BUTTON_TONES)[number];

export type ButtonSize = (typeof BUTTON_SIZES)[number];

export type IconButtonSize = (typeof ICON_BUTTON_SIZES)[number];

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'> & {
  variant?: ButtonVariant;
  tone?: ButtonTone;
  size?: ButtonSize;
  /** A leading (or trailing) glyph; `loading` replaces it with a spinner. */
  icon?: ReactNode;
  iconPosition?: 'start' | 'end';
  /** Disables the control and swaps the icon for a spinner. */
  loading?: boolean;
  fullWidth?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
};

export type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'color'
> & {
  /** Required: an icon-only control has no text to be named by. */
  'aria-label': string;
  icon: ReactNode;
  variant?: Exclude<ButtonVariant, 'link'>;
  tone?: ButtonTone;
  size?: IconButtonSize;
  loading?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
};
