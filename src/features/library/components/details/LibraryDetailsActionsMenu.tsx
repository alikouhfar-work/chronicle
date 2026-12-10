import { Fragment } from 'react';
import { IconDotsVertical } from '@tabler/icons-react';
import type { LibraryDetailsActionsMenuProps } from '@/features/library/types/libraryDetailsActionsMenu';
import { Dropdown } from '@/shared/ui/Dropdown';

const hasRow = (action: unknown): boolean => action !== null && action !== undefined && action !== false;

/**
 * The title's overflow menu: the actions that are real but not primary.
 *
 * It takes one ordered list and renders it, rather than composing rows as children —
 * the header decides *what* the actions are, this component only decides how a menu
 * looks and behaves (keyboard rules and panel shape come from `shared/ui/Dropdown`).
 */
export const LibraryDetailsActionsMenu = ({
  actions,
  label = 'Title actions',
}: LibraryDetailsActionsMenuProps) => {
  const rows = actions.filter(hasRow);
  if (rows.length === 0) return null;

  return (
    <Dropdown
      label={label}
      triggerLabel="More actions"
      trigger={<IconDotsVertical size={15} className="text-accent-ink" aria-hidden />}
      triggerClassName="size-8 px-0"
    >
      {rows.map((action, index) => (
        <Fragment key={index}>{action}</Fragment>
      ))}
    </Dropdown>
  );
};
