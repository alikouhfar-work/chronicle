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
 * The toolbar is the sheet's: the tabs are an underline on a hairline that runs
 * the full width of the row, and the sort control is a compact chip sitting on
 * that same line — not a native `<select>` in a separate column, which is what
 * made the old header read as a form rather than as a section head.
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
    <div className="space-y-[18px]">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line">
        <div role="tablist" aria-label="Shared library" className="flex items-center gap-[22px]">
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
                className={`-mb-px flex min-h-11 cursor-pointer items-center gap-[7px] border-b-2 px-px text-xs transition-colors ${
                  isActive
                    ? 'border-accent-strong font-bold text-ink'
                    : 'border-transparent font-semibold text-ink-muted hover:border-line-strong hover:text-ink-secondary'
                }`}
              >
                <Icon size={14} className={isActive ? 'text-accent-ink' : 'text-ink-subtle'} />
                {option.label}
                <span
                  className={`rounded-pill px-1.5 py-0.5 text-micro font-bold tabular-nums ${
                    isActive ? 'bg-accent-soft text-accent-ink' : 'bg-surface-soft text-ink-muted'
                  }`}
                >
                  {option.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pb-1">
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
        <ul className="grid grid-cols-2 gap-x-4 gap-y-[22px] sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {active.map((item) => (
            <ProfileLibraryCard key={`${item.mediaType}-${item.id}`} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
};
