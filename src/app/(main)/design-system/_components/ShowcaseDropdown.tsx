'use client';

import { useState } from 'react';
import { IconCheck, IconStar, IconTrash } from '@tabler/icons-react';
import { Dropdown } from '@/shared/ui/Dropdown';
import type { DropdownProps } from '@/shared/types/dropdown';

const ITEMS = [
  { id: 'track', label: 'Track this title', icon: IconStar },
  { id: 'watched', label: 'Mark all episodes watched', icon: IconCheck },
  { id: 'delete', label: 'Delete from library', icon: IconTrash, tone: 'danger' as const },
];

/**
 * The real menu, opened from the gallery: the trigger is a labelled control here and
 * a 32px icon button in the page header, which is the point of the `trigger` slot.
 * Choosing a row writes what was chosen so the specimen proves it fires. `align` is
 * an axis — the panel docks to the trigger's left or right edge.
 */
export const ShowcaseDropdownSpecimen = ({
  align = 'start',
}: {
  align?: NonNullable<DropdownProps['align']>;
}) => {
  const [chosen, setChosen] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <Dropdown
        label={`Specimen actions (${align})`}
        triggerLabel={`Open the ${align} menu`}
        trigger={
          <>
            <IconStar size={14} aria-hidden />
            Actions
          </>
        }
        triggerClassName="h-control px-3"
        align={align}
        items={ITEMS.map((item) => ({ ...item, onSelect: () => setChosen(item.label) }))}
      />
      <p className="text-micro text-ink-subtle">
        {chosen ? `Chose: ${chosen}` : 'Open the menu — arrows, Home/End and Escape work.'}
      </p>
    </div>
  );
};

/**
 * The rows the item type allows but the matrix above does not show: a disabled row
 * (kept visible, because hiding it would change the menu's length as state changes)
 * and a custom row rendered through `children` when a row is a control rather than
 * an action.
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
