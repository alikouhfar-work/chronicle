import type { ReactNode } from 'react';

export type LibraryDetailsActionsMenuProps = {
  /**
   * The show-level bulk write ("mark all episodes watched"), drawn as a menu row
   * rather than a button in the tracking row: it is a shortcut, used once, and it
   * was competing with the status control for the same line.
   */
  bulkAction?: ReactNode;
  extraActions?: ReactNode;
  shareButton: ReactNode;
};
