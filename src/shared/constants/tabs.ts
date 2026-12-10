/**
 * The keys the tab strip answers itself.
 *
 * Arrows move the selection and wrap at both ends; Home/End jump to the first and
 * last tab. Every other key is left to the browser, so a letter typed while the
 * strip has focus is not swallowed. Kept out of `Tabs.tsx` so that file holds only
 * the strip (Article VI.1).
 */
export const TAB_NAV_KEYS: readonly string[] = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
