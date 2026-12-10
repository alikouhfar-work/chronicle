import { clsx } from 'clsx';
import type { InputProps, InputSize, InputVariant } from '@/shared/types/input';

/**
 * The one text field.
 *
 * Two elements: a wrapper that owns the control box (boundary, fill, height,
 * prefix/suffix slots) and a native `<input>` that fills it. Native means
 * autofill, IME and screen readers keep working; the wrapper is what the design
 * system styles, because a bare input cannot carry a slot on either side.
 *
 * Decisions worth keeping:
 *
 *   - **No pill shape.** The radius is `radius-control` (12px): roundness is
 *     radius ÷ the smaller dimension, so 12px on a 40px field is 0.30 and reads
 *     soft. A pill is a badge/avatar shape; a text field in a form is not.
 *   - **The box's defaults live in `@layer components`** (`.input-box*` in
 *     `globals.css`), not in a utilities string. That is what makes `className`
 *     work: Tailwind resolves two conflicting utilities by its own sort order, so
 *     an appended `bg-accent-soft` measured **sunken** — the override was in the
 *     class list and had no effect. A components-layer default loses to any
 *     utility the caller writes, which is the contract this prop promises.
 *   - **The boundary is `line-control` in every variant.** It is the only border a
 *     form control may use (3.68:1 on canvas, 3.19:1 on `surface-raised`); hover
 *     moves the edge to `line-strong` only, never to a decorative hairline, so
 *     hover cannot regress the 3:1 floor. Focus adds nothing either — the caret and
 *     the typed text are the indicator, owned by the global
 *     `:where(input, textarea, select)` rule.
 *   - **Height comes from the `size-control` tokens**, on the wrapper. Never
 *     `flex-1` on the input: inside a `flex-col` parent that resolves the basis
 *     against the height and silently collapses the box.
 *   - **Slots are inert by default** (`pointer-events-none`) so they cannot eat
 *     clicks meant for the field. An interactive suffix (a clear button) opts back
 *     in via `[&>*]:pointer-events-auto` on the slot.
 */
const VARIANT_CLASS: Record<InputVariant, string> = {
  default: 'input-box--default',
  raised: 'input-box--raised',
  soft: 'input-box--soft',
};

/** `md` is the one responsive step: 44px on a finger, 40px on a mouse. */
const SIZE_CLASS: Record<InputSize, string> = {
  sm: 'input-box--sm',
  md: 'input-box--md',
  lg: 'input-box--lg',
};

/** The value's type register — the same one `Textarea` reads (`.input-type--*`). */
const TYPE_CLASS: Record<InputSize, string> = {
  sm: 'input-type--sm',
  md: 'input-type--md',
  lg: 'input-type--lg',
};

/** Box inset, and the padding a slot's own width needs cleared on its side. */
const SLOTS: Record<InputSize, { inset: string; left: string; right: string }> = {
  sm: { inset: 'px-2.5', left: 'pl-8', right: 'pr-8' },
  md: { inset: 'px-3', left: 'pl-9', right: 'pr-9' },
  lg: { inset: 'px-3.5', left: 'pl-10', right: 'pr-10' },
};

export const Input = ({
  variant = 'default',
  size = 'md',
  prefix,
  suffix,
  invalid = false,
  className,
  inputClassName,
  style,
  inputStyle,
  ref,
  ...rest
}: InputProps) => {
  const slots = SLOTS[size];
  const hasPrefix = prefix !== undefined;
  const hasSuffix = suffix !== undefined;

  return (
    <div
      className={clsx(
        // `group` is a marker class, so it must be in the class attribute — it
        // cannot be `@apply`d in the components layer. A suffix needs it for
        // `group-has-[…]` (the notes toolbar's `/` hint).
        'input-box group',
        VARIANT_CLASS[variant],
        SIZE_CLASS[size],
        TYPE_CLASS[size],
        invalid && 'input-box--invalid',
        className,
      )}
      data-invalid={invalid || undefined}
      style={style}
    >
      {hasPrefix && (
        <span
          className={clsx(
            'pointer-events-none absolute inset-y-0 left-0 flex items-center text-ink-subtle',
            slots.inset,
          )}
        >
          {prefix}
        </span>
      )}

      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={clsx(
          'h-full w-full min-w-0 border-0 bg-transparent text-ink placeholder:text-ink-subtle disabled:cursor-not-allowed',
          slots.inset,
          hasPrefix && slots.left,
          hasSuffix && slots.right,
          inputClassName,
        )}
        style={inputStyle}
        {...rest}
      />

      {hasSuffix && (
        <span
          className={clsx(
            'absolute inset-y-0 right-0 flex items-center text-ink-subtle [&>*]:pointer-events-auto',
            slots.inset,
          )}
        >
          {suffix}
        </span>
      )}
    </div>
  );
};
