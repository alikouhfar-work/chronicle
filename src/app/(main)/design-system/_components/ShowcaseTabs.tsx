'use client';

import { useState } from 'react';
import { Tabs } from '@/shared/ui/Tabs';
import { SHOWCASE_TAB_ITEMS } from '@/app/(main)/design-system/constants';
import type { ShowcaseTab, ShowcaseTabsSpecimenProps } from '@/app/(main)/design-system/types';

/**
 * `bordered` is an axis: the strip draws its hairline by default, and a toolbar can
 * turn it off. The items exercise every decoration slot — an icon with a count, a
 * count at zero, and a status dot on a tab that has no count.
 */
export const ShowcaseTabsSpecimen = ({ bordered = true }: ShowcaseTabsSpecimenProps) => {
  const [value, setValue] = useState<ShowcaseTab>('series');

  return (
    <div className="space-y-3">
      <Tabs
        items={SHOWCASE_TAB_ITEMS}
        value={value}
        onChange={setValue}
        ariaLabel={bordered ? 'Showcase tabs' : 'Showcase tabs, unbordered'}
        bordered={bordered}
      />
      <p className="text-micro text-ink-subtle">
        Active panel: <span className="font-semibold text-ink-secondary">{value}</span>
      </p>
    </div>
  );
};
