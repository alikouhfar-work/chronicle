/**
 * The shared field's variant axes.
 *
 * These arrays are the source of truth for the unions in
 * `shared/types/input.ts`: the type is derived from the array, the component's
 * class maps are keyed by the type (so a new entry fails `tsc` until it has a
 * class), and the showcase iterates the same arrays — which is what keeps a
 * written gallery from silently missing a variant.
 */
export const INPUT_VARIANTS = ['default', 'raised', 'soft'] as const;

export const INPUT_SIZES = ['sm', 'md', 'lg'] as const;
