import type { ComponentType, ReactNode } from 'react';

/**
 * A destructive confirmation, portalled to `document.body`.
 *
 * The pattern was proven in `LibraryMediaDeleteButton`, and the reasons it looks the
 * way it does are worth keeping with it:
 *
 *   - It portals out of the card. Ancestors with a transform (a hover lift, a
 *     fade-in) become the containing block for `position: fixed`, which traps or
 *     clips the overlay inside the card it is supposed to cover.
 *   - It stops propagation on the overlay even though it is portalled, because
 *     portal events still bubble through the REACT tree. Without it, a backdrop
 *     click inside a card that is itself a link would navigate.
 *   - It focuses Cancel on open, not Delete. The safe choice is the default, so a
 *     stray Enter on a dialog that just appeared cancels rather than destroys.
 *   - It locks background scroll and closes on Escape.
 *
 * Nothing here decides what "confirm" means; the caller owns the action, which is
 * what lets one dialog serve a note, a review or a library title.
 */
export type ConfirmDialogProps = {
  open: boolean;
  /** Rendered as the dialog's accessible name. A question, not a label. */
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  /** True while the action runs: disables both buttons and marks them busy. */
  pending: boolean;
  /** Applied during the close transition, before the element is unmounted. */
  leaving: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  /** The subject of the confirmation, drawn in the icon tile (alert by default). */
  icon?: ComponentType<{ size?: number | string; className?: string }>;
  /** Optional extra content between the copy and the buttons. */
  children?: ReactNode;
};
