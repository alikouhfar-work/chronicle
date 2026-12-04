export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

export type AvatarProps = {
  name: string | null;
  image: string | null;
  size?: AvatarSize;
  className?: string;
  /**
   * Draw the sheet's hero treatment: the accent gradient with a soft outer glow.
   * Used for the profile rail's own portrait, where the identity is the subject.
   */
  hero?: boolean;
  /** Print a small presence dot in the corner. */
  presence?: boolean;
  /** Draw one initial instead of two, for a tile too small for the pair. */
  compact?: boolean;
  /**
   * An exact pixel size, overriding `size`. The named steps are the scale; this
   * exists for the two places the design pins a portrait to a specific number
   * (the rail's 72px, the masthead's 56px) where a utility override would race
   * the step's own class.
   */
  px?: number;
};
