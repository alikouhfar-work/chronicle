import 'server-only';

import { tmdbFetchForUser as tmdbFetch } from '@/infra/tmdb/forUser';
import type { SearchPerson } from '@/shared/types/searchResultEntry';
import { logError } from '@/infra/logging/logger';

type MultiSearchRaw = {
  results: Array<Record<string, unknown> & { media_type?: string }>;
};

const MAX_PEOPLE = 8;

const toPerson = (value: Record<string, unknown>): SearchPerson | null => {
  const id = value.id;
  const name = value.name;
  if (typeof id !== 'number' || typeof name !== 'string' || !name) return null;

  const profilePath = typeof value.profile_path === 'string' ? value.profile_path : null;
  // TMDB returns many people without a portrait; a card with no face and no
  // role is noise in a results grid.
  if (!profilePath) return null;

  const department =
    typeof value.known_for_department === 'string' ? value.known_for_department : 'Acting';

  return { id, name, profilePath, knownForDepartment: department };
};

/**
 * Cast and crew for a search term. Comes out of the same `/search/multi` call
 * the media query already makes — TMDB returns all three kinds together, so
 * reusing it costs nothing extra.
 */
export const searchPeople = async (query: string): Promise<SearchPerson[]> => {
  const trimmed = query.trim();
  if (!trimmed) return [];

  try {
    const response = await tmdbFetch<MultiSearchRaw>(
      `/search/multi?query=${encodeURIComponent(trimmed)}&include_adult=false`,
      { next: { revalidate: 300 } },
    );

    return response.results
      .filter((result) => result.media_type === 'person')
      .map(toPerson)
      .filter((person): person is SearchPerson => person !== null)
      .slice(0, MAX_PEOPLE);
  } catch (error) {
    logError({ event: 'search.people', action: 'searchPeople', error });
    return [];
  }
};
