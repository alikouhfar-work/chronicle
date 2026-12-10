/**
 * The shared button's axes.
 *
 * These arrays are the source of truth for the unions in `shared/types/button.ts`:
 * the type is derived from the array, the component's class maps are keyed by the
 * type (so a new entry fails `tsc` until it has a class), and the showcase iterates
 * the same arrays — which is what keeps a written gallery from silently missing a
 * variant or a tone.
 */
export const BUTTON_VARIANTS = ['solid', 'outline', 'soft', 'ghost', 'link'] as const;

export const BUTTON_TONES = ['accent', 'neutral', 'danger'] as const;

/** `sm` 32px (dense), `md` 40px on a mouse and 44px on a finger, `lg` 44px. */
export const BUTTON_SIZES = ['sm', 'md', 'lg'] as const;

/** Square, icon-only: 28 / 32 / 40px. */
export const ICON_BUTTON_SIZES = ['sm', 'md', 'lg'] as const;
