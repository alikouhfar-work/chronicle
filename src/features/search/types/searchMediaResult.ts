import type { SearchResult } from './searchResult';

/**
 * One row in a unified search response: the mapped TMDB result plus the viewer's
 * tracking state for it. `isTracked` is resolved from the caller's library, and
 * degrades to `false` for anonymous visitors and crawlers.
 */
export type SearchMediaResultItem = SearchResult & { isTracked: boolean };

export type SearchMediaResult = SearchMediaResultItem[];
