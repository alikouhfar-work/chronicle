/**
 * The skeleton's radius axis.
 *
 * An array, not a bare union, for the same reason as `INPUT_SIZES`: the component's
 * class map is keyed by the derived type, so a new entry fails `tsc` until it has a
 * class, and the gallery can iterate the list instead of re-typing it.
 */
export const SKELETON_RADII = ['xs', 'control', 'pill', 'none'] as const;
