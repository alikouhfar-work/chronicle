'use client';

import { useState } from 'react';
import { IconMovie, IconDeviceTv, IconBookmark } from '@tabler/icons-react';
import { Tabs } from '@/shared/ui/Tabs';
import type { TabItem } from '@/shared/types/tabs';

type ShowcaseTab = 'series' | 'films' | 'watchlist';

const ITEMS: readonly TabItem<ShowcaseTab>[] = [
  { id: 'series', label: 'Series', icon: IconDeviceTv, count: 6 },
  { id: 'films', label: 'Films', icon: IconMovie, count: 0 },
  { id: 'watchlist', label: 'Watchlist', icon: IconBookmark, dotClassName: 'bg-warning' },
];

/**
 * `bordered` is an axis: the strip draws its hairline by default, and a toolbar can
 * turn it off. The items exercise every decoration slot — an icon with a count, a
 * count at zero, and a status dot on a tab that has no count.
 */
export const ShowcaseTabsSpecimen = ({ bordered = true }: { bordered?: boolean }) => {
  const [value, setValue] = useState<ShowcaseTab>('series');

  return (
    <div className="space-y-3">
      <Tabs
        items={ITEMS}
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
