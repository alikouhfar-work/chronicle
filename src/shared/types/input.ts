import type { CSSProperties, InputHTMLAttributes, ReactNode, Ref } from 'react';
import type { INPUT_SIZES, INPUT_VARIANTS } from '@/shared/constants/input';

/**
 * Which substrate the field sits on. Named by role, not by look:
 *
 *   - `default` — a sunken well on the canvas or a card (the Field recipe in
 *     `docs/design-system.md` §10).
 *   - `raised` — a field on a popover, dialog, drawer or auth panel, where the
 *     well would double-darken a surface that is already lifted.
 *   - `soft` — a translucent fill for toolbars and filter rows on a known surface.
 *
 * Every variant keeps the `line-control` boundary, because WCAG 1.4.11 wants a
 * 3:1 control edge and this is the one token that clears it on all substrates.
 */
export type InputVariant = (typeof INPUT_VARIANTS)[number];

/**
 * The control-height scale: `sm` 32px (dense, mouse-only), `md` 40px on desktop
 * and 44px below `sm` (the touch floor), `lg` 44px everywhere.
 */
export type InputSize = (typeof INPUT_SIZES)[number];

/**
 * A text field.
 *
 * `className` styles the wrapper (the control box — width, margins, an accent
 * boundary), `inputClassName` styles the native `<input>` (type register,
 * tracking), and `style` / `inputStyle` are the inline escape hatches for values
 * a utility cannot express (a measured width, a one-off CSS custom property).
 */
export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> & {
  variant?: InputVariant;
  size?: InputSize;
  /** A leading slot: an icon, a currency mark, a handle's `@`. */
  prefix?: ReactNode;
  /** A trailing slot: a unit, a keyboard hint, a clear button. */
  suffix?: ReactNode;
  /** Applies the error boundary and `aria-invalid`; pair it with visible copy. */
  invalid?: boolean;
  className?: string;
  inputClassName?: string;
  style?: CSSProperties;
  inputStyle?: CSSProperties;
  ref?: Ref<HTMLInputElement>;
};
