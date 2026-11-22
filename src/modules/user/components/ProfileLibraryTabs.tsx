'use client';

import { useState } from 'react';
import { IconDeviceTv, IconMovie } from '@tabler/icons-react';
import { ProfileLibraryCard } from '@/modules/user/components/ProfileLibraryCard';
import { EmptyState } from '@/shared/ui/EmptyState';
import type {
  ProfileLibraryTab,
  ProfileLibraryTabsProps,
} from '@/modules/user/types/profileLibraryTabs';

/**
 * The profile's media list: two tabs, each a poster grid. Nothing here fetches —
 * the page fetched both lists once and this only decides what is on screen.
 */
export const ProfileLibraryTabs = ({ movies, shows }: ProfileLibraryTabsProps) => {
  const [tab, setTab] = useState<ProfileLibraryTab>(shows.length >= movies.length ? 'shows' : 'movies');

  const tabs: Array<{ id: ProfileLibraryTab; label: string; count: number }> = [
    { id: 'shows', label: 'TV Series', count: shows.length },
    { id: 'movies', label: 'Movies', count: movies.length },
  ];

  const active = tab === 'shows' ? shows : movies;

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Profile library"
        className="flex items-center gap-1 rounded-pill border border-line bg-surface-raised/90 p-1 shadow-card select-none"
      >
        {tabs.map((option) => {
          const isActive = tab === option.id;
          const Icon = option.id === 'shows' ? IconDeviceTv : IconMovie;

          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setTab(option.id)}
              className={`apple-pill-btn flex cursor-pointer items-center gap-2 px-4 py-2 text-xs font-semibold ${
                isActive
                  ? 'bg-white font-bold text-canvas shadow-card'
                  : 'text-ink-muted hover:bg-surface-soft hover:text-ink'
              }`}
            >
              <Icon size={14} className={isActive ? 'text-canvas' : 'text-accent-ink'} />
              {option.label}
              <span
                className={`rounded-pill px-1.5 py-px text-micro ${
                  isActive ? 'bg-canvas/15 text-canvas' : 'bg-surface-soft text-ink-muted'
                }`}
              >
                {option.count}
              </span>
            </button>
          );
        })}
      </div>

      {active.length === 0 ? (
        <EmptyState
          icon={tab === 'shows' ? IconDeviceTv : IconMovie}
          title={tab === 'shows' ? 'No series shared' : 'No movies shared'}
          description="This list is empty right now."
          compact
        />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {active.map((item) => (
            <ProfileLibraryCard key={`${item.mediaType}-${item.id}`} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
};
