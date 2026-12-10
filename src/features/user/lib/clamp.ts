/**
 * Pull `value` into `[-limit, limit]`.
 *
 * The crop's pan is measured from the frame's centre, so its bounds are
 * symmetric and the limit is always a positive half-width.
 */
export const clamp = (value: number, limit: number): number =>
  Math.min(Math.max(value, -limit), limit);
