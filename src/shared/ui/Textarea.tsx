import { clsx } from 'clsx';
import {
  TEXTAREA_PADDING,
  TEXTAREA_TYPE_CLASS,
  TEXTAREA_VARIANT_CLASS,
} from '@/shared/constants/textareaClasses';
import type { TextareaProps } from '@/shared/types/textarea';

/**
 * A multi-line field.
 *
 * Same box as `Input` — one `.input-box*` family, so the substrate, boundary and
 * error treatment cannot drift between a one-line and a many-line control — with
 * the height left to the content (`rows` / `resize`). The radius is the control
 * step, not a pill.
 *
 * `size` only sets the horizontal padding and the shared type register: a textarea
 * cannot take a fixed height, which is exactly why it does not reuse `Input`'s
 * height classes.
 * Width, rows and resize stay the caller's, because a composer and a report note
 * genuinely differ.
 */

export const Textarea = ({
  variant = 'default',
  size = 'md',
  invalid = false,
  className,
  textareaClassName,
  style,
  textareaStyle,
  ref,
  ...rest
}: TextareaProps) => (
  <div
    className={clsx(
      'input-box block',
      TEXTAREA_VARIANT_CLASS[variant],
      TEXTAREA_TYPE_CLASS[size],
      invalid && 'input-box--invalid',
      className,
    )}
    data-invalid={invalid || undefined}
    style={style}
  >
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={clsx(
        'block w-full resize-y border-0 bg-transparent text-ink placeholder:text-ink-subtle',
        TEXTAREA_PADDING[size],
        textareaClassName,
      )}
      style={textareaStyle}
      {...rest}
    />
  </div>
);
