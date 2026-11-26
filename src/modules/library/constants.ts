/**
 * Matches the fade-out animation on the delete confirmation, so the dialog is
 * unmounted only after it has finished leaving the screen.
 */
export const LIBRARY_DELETE_CLOSE_ANIMATION_MS = 150;

/** Page header copy. Owned here so the route and its shell cannot disagree. */
export const LIBRARY_PAGE_COPY = {
  eyebrow: 'Your Library',
  title: 'Cinema & Series Collection',
  description:
    'Organize, filter, and review all your tracked television series and feature films.',
} as const;
