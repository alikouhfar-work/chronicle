import { auth } from '@/infra/auth/auth';
import { searchMedia } from '@/modules/discovery/search/queries/searchMedia';
import { searchPeople } from '@/modules/discovery/search/queries/searchPeople';
import { UnifiedSearchResults } from '@/modules/discovery/search/components/UnifiedSearchResults';
import { SearchResultError } from '@/modules/discovery/search/components/SearchResultError';
import { searchUsers } from '@/modules/user/services/searchUsers';
import type { TrackedSearchResult } from '@/modules/discovery/search/types/unifiedSearch';
import type { SearchPerson, SearchUser } from '@/shared/types/searchResultEntry';
import { getErrorMessage } from '@/shared/lib/errors';

type SearchResultsProps = {
  query: string;
};

/**
 * Composes the three search sources. It lives in the app layer on purpose: a
 * composite read spanning two feature modules belongs above them, not inside
 * one of them (the layering ratchet allows `discovery → user` only as a
 * regression, never as a new edge).
 *
 * Each source degrades independently — a TMDB failure must not hide the users
 * who matched, and vice versa.
 */
export const SearchResults = async ({ query }: SearchResultsProps) => {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const session = await auth().catch(() => null);
  const viewerId = session?.user?.id ?? null;

  let media: TrackedSearchResult[] = [];
  let people: SearchPerson[] = [];
  let users: SearchUser[] = [];
  let failure: string | null = null;

  const [mediaOutcome, peopleOutcome, usersOutcome] = await Promise.all([
    searchMedia(trimmed)
      .then((value) => ({ ok: true as const, value }))
      .catch((error: unknown) => ({ ok: false as const, error })),
    searchPeople(trimmed),
    searchUsers(trimmed, viewerId),
  ]);

  if (mediaOutcome.ok) {
    media = mediaOutcome.value;
  } else {
    failure = getErrorMessage(mediaOutcome.error, 'Could not load search results.');
  }

  people = peopleOutcome;
  users = usersOutcome;

  // Media is the section a search is usually for, so its failure is surfaced;
  // an empty people/users section explains itself inline.
  if (failure && media.length === 0) {
    return <SearchResultError message={failure} />;
  }

  return (
    <UnifiedSearchResults query={trimmed} media={media} people={people} users={users} />
  );
};
