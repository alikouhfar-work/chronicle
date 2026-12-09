'use client';

import { useState } from 'react';
import { IconCheck, IconStar, IconTrash } from '@tabler/icons-react';
import { Dropdown } from '@/shared/ui/Dropdown';

const ITEMS = [
  { id: 'track', label: 'Track this title', icon: IconStar },
  { id: 'watched', label: 'Mark all episodes watched', icon: IconCheck },
  { id: 'delete', label: 'Delete from library', icon: IconTrash, tone: 'danger' as const },
];

/**
 * The real menu, opened from the gallery: the trigger is a labelled control here and
 * a 32px icon button in the page header, which is the point of the `trigger` slot.
 * Choosing a row writes what was chosen so the specimen proves it fires.
 */
export const ShowcaseDropdownSpecimen = () => {
  const [chosen, setChosen] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <Dropdown
        label="Specimen actions"
        triggerLabel="Open the action menu"
        trigger={
          <>
            <IconStar size={14} aria-hidden />
            Actions
          </>
        }
        triggerClassName="h-control px-3"
        align="start"
        items={ITEMS.map((item) => ({ ...item, onSelect: () => setChosen(item.label) }))}
      />
      <p className="text-micro text-ink-subtle">
        {chosen ? `Chose: ${chosen}` : 'Open the menu — arrows, Home/End and Escape work.'}
      </p>
    </div>
  );
};
