import type { InputSize, InputVariant } from '@/shared/types/input';

/**
 * The substrate each `variant` maps to. The `.input-box*` defaults live in
 * `@layer components`, which is what lets a caller's `className` override them.
 */
export const INPUT_VARIANT_CLASS: Record<InputVariant, string> = {
  default: 'input-box--default',
  raised: 'input-box--raised',
  soft: 'input-box--soft',
};

/** `md` is the one responsive step: 44px on a finger, 40px on a mouse. */
export const INPUT_SIZE_CLASS: Record<InputSize, string> = {
  sm: 'input-box--sm',
  md: 'input-box--md',
  lg: 'input-box--lg',
};

/** The value's type register — the same one `Textarea` reads (`.input-type--*`). */
export const INPUT_TYPE_CLASS: Record<InputSize, string> = {
  sm: 'input-type--sm',
  md: 'input-type--md',
  lg: 'input-type--lg',
};

/** Box inset, and the padding a slot's own width needs cleared on its side. */
export const INPUT_SLOTS: Record<InputSize, { inset: string; left: string; right: string }> = {
  sm: { inset: 'px-2.5', left: 'pl-8', right: 'pr-8' },
  md: { inset: 'px-3', left: 'pl-9', right: 'pr-9' },
  lg: { inset: 'px-3.5', left: 'pl-10', right: 'pr-10' },
};
