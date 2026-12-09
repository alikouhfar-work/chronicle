'use client';

import { IconDotsVertical } from '@tabler/icons-react';
import type { LibraryDetailsActionsMenuProps } from '@/features/library/types/libraryDetailsActionsMenu';
import { Dropdown } from '@/shared/ui/Dropdown';

/**
 * The title's overflow menu: the actions that are real but not primary.
 *
 * It used to carry its own open state, outside-click listener and panel; that is
 * `shared/ui/Dropdown` now, so the keyboard rules (first row focused, arrows loop,
 * Escape returns to the trigger) and the panel shape are the same ones every other
 * menu in the product uses.
 */
export const LibraryDetailsActionsMenu = ({
  bulkAction,
  extraActions,
  shareButton,
}: LibraryDetailsActionsMenuProps) => (
  <Dropdown
    label="Title actions"
    triggerLabel="More actions"
    trigger={<IconDotsVertical size={15} className="text-accent-ink" aria-hidden />}
    triggerClassName="size-8 px-0"
  >
    {bulkAction}
    {extraActions}
    {shareButton}
  </Dropdown>
);
