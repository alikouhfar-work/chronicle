import type { DrawerSide } from '@/shared/types/drawer';

/**
 * Everything a drawer's focus trap may stop on.
 *
 * Narrower than `ConfirmDialog`'s selector on purpose: a drawer's body is a list of
 * rows (links and buttons), and the drawer's focus walk was written against that
 * shape. Kept here rather than in the dialog's shared selector so a change to one
 * surface cannot silently change the other's tab order.
 */
export const DRAWER_FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Where the panel sits and which way it slides.
 *
 * Kept as data rather than a chain of ternaries: every placement needs the same three
 * facts (the offscreen transform, the edge it docks to, the corner that stays square),
 * and writing them per-branch is how the first version ended up with a rounded corner
 * on a panel that touches the top edge.
 */
export const DRAWER_PLACEMENT: Record<
  DrawerSide,
  { offscreen: string; dock: string; corner: string }
> = {
  left: { offscreen: '-translate-x-full', dock: 'inset-y-0 left-0', corner: 'surface-docked-left' },
  right: { offscreen: 'translate-x-full', dock: 'inset-y-0 right-0', corner: 'surface-docked-right' },
  bottom: { offscreen: 'translate-y-full', dock: 'inset-x-0 bottom-0', corner: 'surface-docked-bottom' },
};
