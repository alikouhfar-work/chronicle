'use client';

import { useState } from 'react';
import { IconStar } from '@tabler/icons-react';
import { Dropdown } from '@/shared/ui/Dropdown';
import { SHOWCASE_DROPDOWN_ITEMS } from '@/app/(main)/design-system/constants';
import type { ShowcaseDropdownSpecimenProps } from '@/app/(main)/design-system/types';

/**
 * The real menu, opened from the gallery: the trigger is a labelled control here and
 * a 32px icon button in the page header, which is the point of the `trigger` slot.
 * Choosing a row writes what was chosen so the specimen proves it fires. `align` is
 * an axis — the panel docks to the trigger's left or right edge.
 */
export const ShowcaseDropdownSpecimen = ({
  align = 'start',
}: ShowcaseDropdownSpecimenProps) => {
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
        items={SHOWCASE_DROPDOWN_ITEMS.map((item) => ({ ...item, onSelect: () => setChosen(item.label) }))}
      />
      <p className="text-micro text-ink-subtle">
        {chosen ? `Chose: ${chosen}` : 'Open the menu — arrows, Home/End and Escape work.'}
      </p>
    </div>
  );
};
