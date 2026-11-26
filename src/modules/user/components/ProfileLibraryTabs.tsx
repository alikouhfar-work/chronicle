'use client';

import { useState } from 'react';
import { IconDeviceTv, IconMovie } from '@tabler/icons-react';
import { ProfileLibraryCard } from '@/modules/user/components/ProfileLibraryCard';
import { ProfileLibrarySortSelect } from '@/modules/user/components/ProfileLibrarySortSelect';
import { EmptyState } from '@/shared/ui/EmptyState';
import { PROFILE_LIBRARY_EMPTY_COPY } from '@/modules/user/constants';
import { sortProfileLibrary } from '@/modules/user/lib/sortProfileLibrary';
import type { ProfileLibrarySort } from '@/modules/user/types/profileLibrarySort';
import type {
  ProfileLibraryTab,
  ProfileLibraryTabsProps,
} from '@/modules/user/types/profileLibraryTabs';

const TAB_ICONS = { shows: IconDeviceTv, movies: IconMovie } as const;

/**
 * The shelf: which list is on screen, in what order, and nothing else. The page
 * fetched both lists once; this owns two pieces of view state and no data.
 *
 * The tab row is an underline, not a pill track with a white active chip — the
 * active tab is the one thing on the page that should read as selected, not as
 * the brightest object in the frame.
 */
export const ProfileLibraryTabs = ({ movies, shows }: ProfileLibraryTabsProps) => {
  const [tab, setTab] = useState<ProfileLibraryTab>(
    shows.length >= movies.length ? 'shows' : 'movies',
  );
  const [sort, setSort] = useState<ProfileLibrarySort>('recent');

  const tabs: Array<{ id: ProfileLibraryTab; label: string; count: number }> = [
    { id: 'shows', label: 'Series', count: shows.length },
    { id: 'movies', label: 'Films', count: movies.length },
  ];

  const active = sortProfileLibrary(tab === 'shows' ? shows : movies, sort);
  const activeIcon = TAB_ICONS[tab];
  const emptyCopy = PROFILE_LIBRARY_EMPTY_COPY[tab];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-line">
        <div role="tablist" aria-label="Shared library" className="flex items-center gap-5">
          {tabs.map((option) => {
            const isActive = tab === option.id;
            const Icon = TAB_ICONS[option.id];

            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setTab(option.id)}
                className={`-mb-px flex min-h-11 cursor-pointer items-center gap-2 border-b-2 px-0.5 text-sm transition-colors ${
                  isActive
                    ? 'border-accent-strong font-bold text-ink'
                    : 'border-transparent font-medium text-ink-muted hover:border-line-strong hover:text-ink-secondary'
                }`}
              >
                <Icon size={15} className={isActive ? 'text-accent-ink' : 'text-ink-subtle'} />
                {option.label}
                <span
                  className={`rounded-pill px-1.5 py-0.5 text-micro font-semibold tabular-nums ${
                    isActive ? 'bg-accent-soft text-accent-ink' : 'bg-surface-soft text-ink-muted'
                  }`}
                >
                  {option.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="-mt-1 pb-2">
          <ProfileLibrarySortSelect value={sort} onChange={setSort} />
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
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {active.map((item) => (
            <ProfileLibraryCard key={`${item.mediaType}-${item.id}`} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
};
