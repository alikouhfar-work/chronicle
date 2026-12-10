/**
 * The skeleton's radius axis.
 *
 * An array, not a bare union, for the same reason as `INPUT_SIZES`: the component's
 * class map is keyed by the derived type, so a new entry fails `tsc` until it has a
 * class, and the gallery can iterate the list instead of re-typing it.
 */
export const SKELETON_RADII = ['xs', 'control', 'pill', 'none'] as const;

/**
 * The radius each `radius` value resolves to.
 *
 * Keyed off the array above rather than by importing the derived type back, which
 * would make this module and `types/skeleton` import each other; a new entry still
 * fails `tsc` until it has a class, and the gallery can read the same list.
 */
export const SKELETON_RADIUS_CLASS: Record<(typeof SKELETON_RADII)[number], string> = {
  xs: 'rounded-xs',
  control: 'rounded-control',
  pill: 'rounded-pill',
  none: 'rounded-none',
};
