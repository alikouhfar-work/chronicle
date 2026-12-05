import type { ProfileLibraryItem } from '@/features/user/types/profileLibrary';
import type { ProfileLibrarySort } from '@/features/user/types/profileLibrarySort';

/**
 * The shelf's ordering, applied to the list the server already returned.
 *
 * The server sends newest-first, so `recent` is a no-op that deliberately keeps
 * that order rather than re-deriving it from a date the row does not carry.
 * Ratings only exist on films; series (rating `null`) sink below every rated
 * title but keep their relative order, so a shelf of series is not scrambled by
 * choosing "Highest rated".
 */
export const sortProfileLibrary = (
  items: ProfileLibraryItem[],
  sort: ProfileLibrarySort,
): ProfileLibraryItem[] => {
  if (sort === 'recent') return items;

  const copy = [...items];

  if (sort === 'title') {
    return copy.sort((left, right) => left.name.localeCompare(right.name));
  }

  const ranked = copy.filter((item) => item.rating !== null);
  const unranked = copy.filter((item) => item.rating === null);

  ranked.sort((left, right) => (right.rating ?? 0) - (left.rating ?? 0));
  return [...ranked, ...unranked];
};
