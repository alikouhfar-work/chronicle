import type { CSSProperties, Ref, TextareaHTMLAttributes } from 'react';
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
 * height classes. Width, rows and resize stay the caller's, because a composer and
 * a report note genuinely differ.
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
