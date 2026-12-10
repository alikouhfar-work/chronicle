/**
 * The close animation is a class on the outgoing element, so a component has to
 * outlive the click by the length of the fade. Kept as a named constant so a test
 * can advance the clock by exactly this much instead of guessing.
 */
export const CONFIRM_CLOSE_ANIMATION_MS = 150;
