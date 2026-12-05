import type { LibraryMediaTypeSwitchProps } from '@/features/library/types/libraryMediaTypeSwitch';

/**
 * The switch's href for one media type, carrying the current filter state across so
 * toggling type does not silently reset status, sort or search.
 */
export const buildHref = (
  type: 'tv' | 'movie',
  { status, sort, search }: Pick<LibraryMediaTypeSwitchProps, 'status' | 'sort' | 'search'>,
): string => {
  const params = new URLSearchParams({ type });
  if (status && status !== 'all') params.set('status', status);
  if (sort && sort !== 'recent') params.set('sort', sort);
  if (search) params.set('search', search);
  return `/library?${params.toString()}`;
};
