'use client';

import { useState } from 'react';
import { IconCheck, IconStar, IconTrash } from '@tabler/icons-react';
import { Dropdown } from '@/shared/ui/Dropdown';

/**
 * The rows the item type allows but the matrix does not show: a disabled row (kept
 * visible, because hiding it would change the menu's length as state changes) and a
 * custom row rendered through `children` when a row is a control rather than an
 * action.
 */
export const ShowcaseDropdownStates = () => {
  const [chosen, setChosen] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <Dropdown
        label="Specimen rows"
        triggerLabel="Open the rows menu"
        trigger="Rows"
        triggerClassName="h-control px-3"
        items={[
          {
            id: 'track',
            label: 'Track this title',
            icon: IconStar,
            onSelect: () => setChosen('Track'),
          },
          {
            id: 'watched',
            label: 'Mark all episodes watched',
            icon: IconCheck,
            disabled: true,
            onSelect: () => setChosen('should not fire'),
          },
          {
            id: 'delete',
            label: 'Delete from library',
            icon: IconTrash,
            tone: 'danger',
            onSelect: () => setChosen('Delete'),
          },
        ]}
      >
        <p className="px-2.5 py-2 text-micro text-ink-subtle">
          A custom row through <code className="font-mono">children</code>
        </p>
      </Dropdown>
      <p className="text-micro text-ink-subtle">
        {chosen ? `Chose: ${chosen}` : 'The disabled row stays in place and cannot be chosen.'}
      </p>
    </div>
  );
};
