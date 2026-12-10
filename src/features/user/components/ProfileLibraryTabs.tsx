'use client';

import { useState } from 'react';

import { ProfileLibraryCard } from '@/features/user/components/ProfileLibraryCard';
import { ProfileLibrarySortDropdown } from '@/features/user/components/ProfileLibrarySortDropdown';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Tabs } from '@/shared/ui/Tabs';
import { PROFILE_LIBRARY_EMPTY_COPY, PROFILE_TAB_ICONS } from '@/features/user/constants';
import { sortProfileLibrary } from '@/features/user/lib/sortProfileLibrary';
import type { ProfileLibrarySort } from '@/features/user/types/profileLibrarySort';
import type {
  ProfileLibraryTab,
  ProfileLibraryTabsProps,
} from '@/features/user/types/profileLibraryTabs';

/**
 * The shelf: which list is on screen, in what order, and nothing else. The page
 * fetched both lists once; this owns two pieces of view state and no data.
 *
 * The toolbar is the sheet's: `shared/ui/Tabs` draws borderless labels on a hairline
 * that runs the full width of the row, and the sort control is a compact chip
 * sitting on that same line — not a native `<select>` in a separate column, which
 * is what made the old header read as a form rather than as a section head.
 */
export const ProfileLibraryTabs = ({ movies, shows }: ProfileLibraryTabsProps) => {
  const [tab, setTab] = useState<ProfileLibraryTab>(
    shows.length >= movies.length ? 'shows' : 'movies',
  );
  const [sort, setSort] = useState<ProfileLibrarySort>('recent');

  const tabs = [
    { id: 'shows' as const, label: 'Series', count: shows.length, icon: PROFILE_TAB_ICONS.shows },
    { id: 'movies' as const, label: 'Films', count: movies.length, icon: PROFILE_TAB_ICONS.movies },
  ];

  const active = sortProfileLibrary(tab === 'shows' ? shows : movies, sort);
  const activeIcon = PROFILE_TAB_ICONS[tab];
  const emptyCopy = PROFILE_LIBRARY_EMPTY_COPY[tab];

  return (
    <div className="space-y-[18px]">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <Tabs
          items={tabs}
          value={tab}
          onChange={setTab}
          ariaLabel="Shared library"
          className="min-w-0 flex-1"
        />

        <div className="pb-1">
          <ProfileLibrarySortDropdown value={sort} onChange={setSort} />
        </div>
      </div>

      {active.length === 0 ? (
        <EmptyState
          icon={activeIcon}
          title={emptyCopy.title}
          description={emptyCopy.description}
          compact
        />
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-[22px] sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {active.map((item) => (
            <ProfileLibraryCard key={`${item.mediaType}-${item.id}`} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
};
