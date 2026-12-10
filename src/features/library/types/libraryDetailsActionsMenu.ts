import type { ReactNode } from 'react';

export type LibraryDetailsActionsMenuProps = {
  /**
   * The menu's rows, in render order. One list, looped inside the component: a
   * caller adds or drops an action by editing the array, never by editing markup.
   * Falsy entries are skipped, so a conditional action can be passed as `undefined`.
   */
  actions: readonly ReactNode[];
  /** Accessible name for the panel. */
  label?: string;
};
