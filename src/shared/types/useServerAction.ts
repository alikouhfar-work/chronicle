export type FailedActionResult = {
  success: false;
  error: string;
};

export type SucceededActionResult = {
  success: true;
};

/**
 * The result of a Server Action that only reports whether it worked. Used by the
 * delete-the-title actions, which have nothing to hand back — and, importantly, it
 * lives here rather than in a feature module so a leaf feature (movie, show) does
 * not have to import from a composing one (library) just to name its return type.
 */
export type ActionResult = SucceededActionResult | FailedActionResult;

export type UseServerActionOptions = {
  successMessage?: string;
  errorMessage?: string;
  refresh?: boolean;
};
