'use client';

import { IconDeviceTv, IconMovie } from '@tabler/icons-react';
import type { LibraryMediaTypeSwitchProps } from '@/features/library/types/libraryMediaTypeSwitch';
import { buildHref } from '@/features/library/lib/libraryMediaTypeHref';
import { TabNav } from '@/shared/ui/Tabs';

/**
 * The media-type switch, as the shared tab strip.
 *
 * Series and films are two addresses, not two pieces of state, so this is `TabNav`:
 * links with `aria-current="page"`, drawn with the same underline as every other tab.
 * It is a client component only so the icons can be passed as components; the values
 * still come from the URL.
 */
export const LibraryMediaTypeSwitch = ({
  activeType,
  status,
  sort,
  search,
}: LibraryMediaTypeSwitchProps) => (
  <div className="pt-1">
    <TabNav
      ariaLabel="Library media type"
      activeId={activeType}
      items={[
        {
          id: 'tv',
          label: 'TV Series',
          icon: IconDeviceTv,
          href: buildHref('tv', { status, sort, search }),
        },
        {
          id: 'movie',
          label: 'Movies',
          icon: IconMovie,
          href: buildHref('movie', { status, sort, search }),
        },
      ]}
    />
  </div>
);
