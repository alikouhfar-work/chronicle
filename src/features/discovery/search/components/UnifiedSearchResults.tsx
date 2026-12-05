import {
  IconDeviceTv,
  IconSearchOff,
  IconUserCircle,
  IconUsers,
} from '@tabler/icons-react';
import { SearchResultMovieCard } from '@/features/discovery/search/components/SearchResultMovieCard';
import { SearchResultShowCard } from '@/features/discovery/search/components/SearchResultShowCard';
import { SearchPersonCard } from '@/features/discovery/search/components/SearchPersonCard';
import { SearchUserCard } from '@/features/discovery/search/components/SearchUserCard';
import { SearchSection } from '@/features/discovery/search/components/SearchSection';
import { ClearSearch } from '@/features/discovery/search/components/ClearSearch';
import type { UnifiedSearchResultsProps } from '@/features/discovery/search/types/unifiedSearchResults';
import { EmptyState } from '@/shared/ui/EmptyState';

/**
 * Three sections, one term. Media keeps its grid of poster cards; people and
 * users are compact rows, because a face and a handle do not need a 300px tile.
 * Sections render independently — an empty section never hides the others.
 */
export const UnifiedSearchResults = ({
  query,
  media,
  people,
  users,
}: UnifiedSearchResultsProps) => {
  const total = media.length + people.length + users.length;

  if (total === 0) {
    return (
      <EmptyState
        icon={IconSearchOff}
        title={`No results for “${query}”`}
        description="Check the spelling, try a shorter query, or search for a person's name or handle."
        action={<ClearSearch />}
        className="mx-auto max-w-xl"
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <h2 className="text-xs font-semibold text-ink-secondary">
          {total} result{total === 1 ? '' : 's'} for “{query}”
        </h2>
        <ClearSearch />
      </div>

      {media.length > 0 && (
        <SearchSection title="Movies & Series" count={media.length} icon={IconDeviceTv} empty={null}>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {media.map((result) =>
              result.mediaType === 'tv' ? (
                <SearchResultShowCard key={`tv-${result.id}`} {...result} />
              ) : (
                <SearchResultMovieCard key={`movie-${result.id}`} {...result} />
              ),
            )}
          </ul>
        </SearchSection>
      )}

      {(people.length > 0 || users.length > 0) && (
        <div className="grid gap-8 md:grid-cols-2">
          {people.length > 0 && (
            <SearchSection
              title="Cast & Crew"
              count={people.length}
              icon={IconUserCircle}
              empty={null}
            >
              <ul className="grid gap-2 sm:grid-cols-2">
                {people.map((person) => (
                  <SearchPersonCard key={person.id} person={person} />
                ))}
              </ul>
            </SearchSection>
          )}

          {users.length > 0 && (
            <SearchSection title="People on Chronicle" count={users.length} icon={IconUsers} empty={null}>
              <ul className="grid gap-2">
                {users.map((user) => (
                  <SearchUserCard key={user.id} user={user} />
                ))}
              </ul>
            </SearchSection>
          )}
        </div>
      )}
    </div>
  );
};
