/**
 * Everything a focus trap may stop on.
 *
 * One selector, shared by `ConfirmDialog` and `Drawer`. The two had copies that had
 * drifted: the drawer's omitted `select` and `textarea`, so a Tab walk inside a panel
 * with a field could leave the trap entirely. `:not([disabled])` and
 * `[tabindex="-1"]` keep controls that are not stops out of the loop, and `[href]`
 * rather than `a[href]` also catches an SVG `<a>` or an `<area>`.
 */
export const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
