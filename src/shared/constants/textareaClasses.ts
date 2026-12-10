import type { InputSize, InputVariant } from '@/shared/types/input';

/** The multi-line field's substrate, the same `.input-box*` family `Input` uses. */
export const TEXTAREA_VARIANT_CLASS: Record<InputVariant, string> = {
  default: 'input-box--default',
  raised: 'input-box--raised',
  soft: 'input-box--soft',
};

/** The value's type register — the same classes `Input` applies for its size. */
export const TEXTAREA_TYPE_CLASS: Record<InputSize, string> = {
  sm: 'input-type--sm',
  md: 'input-type--md',
  lg: 'input-type--lg',
};

/** Padding only: a textarea cannot take a fixed height, so it never reads `size`. */
export const TEXTAREA_PADDING: Record<InputSize, string> = {
  sm: 'px-2.5 py-1.5',
  md: 'px-3 py-2',
  lg: 'px-3.5 py-3',
};
