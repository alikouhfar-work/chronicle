'use client';

import { useState } from 'react';
import { IconMovie, IconDeviceTv } from '@tabler/icons-react';
import { Tabs } from '@/shared/ui/Tabs';
import type { TabItem } from '@/shared/types/tabs';

/**
 * A client leaf for the gallery, for the same reason `ShowcaseToastSpecimen` is
 * one: `Tabs` takes an `onChange` callback, and a function cannot cross the
 * Server-Component boundary into a Client Component prop.
 */
type ShowcaseTab = 'series' | 'films';

const ITEMS: readonly TabItem<ShowcaseTab>[] = [
  { id: 'series', label: 'Series', icon: IconDeviceTv, count: 6 },
  { id: 'films', label: 'Films', icon: IconMovie, count: 0 },
];

export const ShowcaseTabsSpecimen = () => {
  const [value, setValue] = useState<ShowcaseTab>('series');

  return (
    <div className="space-y-3">
      <Tabs items={ITEMS} value={value} onChange={setValue} ariaLabel="Showcase tabs" />
      <p className="text-micro text-ink-subtle">
        Active panel: <span className="font-semibold text-ink-secondary">{value}</span>
      </p>
    </div>
  );
};
