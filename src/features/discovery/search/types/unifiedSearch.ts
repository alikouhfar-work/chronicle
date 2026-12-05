import type { SearchPerson, SearchUser } from '@/shared/types/searchResultEntry';
import type { SearchResult } from '@/features/discovery/search/types/searchResult';

/**
 * A media result after the tracked lookup: the same shape the poster cards
 * already consume, with the viewer's library flag resolved.
 */
export type TrackedSearchResult = SearchResult & { isTracked: boolean };

/**
 * One search term, three parallel result sets. Empty arrays are a valid
 * answer for every section — the page renders the empty state per section.
 */
export type UnifiedSearchResult = {
  media: TrackedSearchResult[];
  people: SearchPerson[];
  users: SearchUser[];
};
