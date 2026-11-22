import type { TrackedSearchResult } from '@/modules/discovery/search/types/unifiedSearch';
import type { SearchPerson, SearchUser } from '@/shared/types/searchResultEntry';

/** Everything the unified results view renders, resolved on the server. */
export type UnifiedSearchResultsProps = {
  query: string;
  media: TrackedSearchResult[];
  people: SearchPerson[];
  users: SearchUser[];
};
