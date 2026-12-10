import type { CSSProperties, Ref, TextareaHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { InputSize, InputVariant } from '@/shared/types/input';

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
export type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> & {
  variant?: InputVariant;
  /** Padding and type register only — the box grows with its content. */
  size?: InputSize;
  invalid?: boolean;
  className?: string;
  textareaClassName?: string;
  style?: CSSProperties;
  textareaStyle?: CSSProperties;
  ref?: Ref<HTMLTextAreaElement>;
};

const VARIANT_CLASS: Record<InputVariant, string> = {
  default: 'input-box--default',
  raised: 'input-box--raised',
  soft: 'input-box--soft',
};

/** The value's type register — the same classes `Input` applies for its size. */
const TYPE_CLASS: Record<InputSize, string> = {
  sm: 'input-type--sm',
  md: 'input-type--md',
  lg: 'input-type--lg',
};

const PADDING: Record<InputSize, string> = {
  sm: 'px-2.5 py-1.5',
  md: 'px-3 py-2',
  lg: 'px-3.5 py-3',
};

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
      VARIANT_CLASS[variant],
      TYPE_CLASS[size],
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
        PADDING[size],
        textareaClassName,
      )}
      style={textareaStyle}
      {...rest}
    />
  </div>
);
