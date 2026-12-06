import type { SearchPerson, SearchUser } from '@/shared/types/searchResultEntry';
import type { TrackedSearchResult } from '@/features/discovery/search/types/unifiedSearch';

/**
 * One palette query, resolved into the three corpora the command palette groups
 * by. All three are always present: an empty array is a real answer, and the
 * palette renders each group independently so one dead source never hides the
 * others.
 */
export type PaletteResults = {
  media: TrackedSearchResult[];
  people: SearchPerson[];
  users: SearchUser[];
};

/**
 * What the action returns. Mirrors the shape the rest of the app uses for server
 * actions: a discriminated result rather than a throw, because a failed search
 * must render an inline message, not an error boundary.
 */
export type PaletteSearchResult = { success: true; results: PaletteResults } | { success: false; error: string };

/** A static destination the palette can jump to, so it doubles as navigation. */
export type PaletteDestination = {
  href: string;
  label: string;
  description: string;
  shortcut: string;
};
