import { auth } from '@/infra/auth/auth';
import { searchMedia } from '@/features/discovery/server';
import { searchPeople } from '@/features/discovery/server';
import { UnifiedSearchResults } from '@/features/discovery/server';
import { SearchResultError } from '@/features/discovery';
import { searchUsers } from '@/features/user/server';
import type { TrackedSearchResult } from '@/features/discovery';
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
