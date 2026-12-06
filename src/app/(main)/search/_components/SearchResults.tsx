'use server';

import { auth } from '@/infra/auth/auth';
import { searchMedia, searchPeople } from '@/features/discovery/server';
import { searchLibrary } from '@/features/library/server';
import { searchUsers } from '@/features/user/server';
import { describeSearchHealth } from '@/app/(main)/search/_components/searchHealth';
import type { PaletteResults, PaletteSearchResult } from '@/features/discovery';

/** Empty query is a valid request: the palette shows destinations, not an error. */
const EMPTY: PaletteResults = { media: [], people: [], users: [] };

/**
 * The command palette's one read.
 *
 * This lives in the app layer on purpose. A composite read spanning `discovery`
 * (TMDB), `library` (the user's own rows) and `user` (the account graph) belongs above
 * all three, because the layering ratchet does not allow `discovery → library`.
 *
 * Two sources of truth for media, merged:
 *
 *  - `searchLibrary` reads the user's own titles from the database, by name.
 *  - `searchMedia` asks TMDB for the wider catalogue.
 *
 * The library source is not an optimisation, it is the point. TMDB is unreachable
 * from Iran, and the previous shape derived "In your library" by filtering TMDB's
 * answer — so a blocked catalogue also hid the user's own titles. Every source here
 * is independent and independently degradable: artwork may fail, the catalogue may
 * fail, and the palette still answers from whatever survived.
 *
 * Failure handling is the other subtle part. An earlier version reported "search is
 * unavailable" whenever media failed and the local sources were empty, but empty is a
 * perfectly valid local answer — `searchUsers` deliberately excludes the viewer, so a
 * signed-in `@demo` searching "demo" correctly finds nobody. A source failing is only
 * worth surfacing when it leaves the palette with nothing to show AND something
 * actually failed; otherwise the honest answer is an empty result.
 */
export const searchEverything = async (query: string): Promise<PaletteSearchResult> => {
  const trimmed = query.trim();
  if (!trimmed) return { success: true, results: EMPTY };

  const session = await auth().catch(() => null);
  const viewerId = session?.user?.id ?? null;

  const [libraryOutcome, catalogueOutcome, peopleOutcome, usersOutcome] = await Promise.all([
    searchLibrary(trimmed)
      .then((value) => ({ ok: true as const, value }))
      .catch(() => ({ ok: false as const, value: [] })),
    searchMedia(trimmed)
      .then((value) => ({ ok: true as const, value }))
      .catch((error: unknown) => ({ ok: false as const, error })),
    searchPeople(trimmed)
      .then((value) => ({ ok: true as const, value }))
      .catch(() => ({ ok: false as const, value: [] })),
    searchUsers(trimmed, viewerId)
      .then((value) => ({ ok: true as const, value }))
      .catch(() => ({ ok: false as const, value: [] })),
  ]);

  const catalogue = catalogueOutcome.ok ? catalogueOutcome.value : [];

  // A title owned in the library and also returned by the catalogue must appear once,
  // and it must be the library row — that row knows it is tracked.
  const ownedIds = new Set(libraryOutcome.value.filter((item) => item.isTracked).map((item) => item.id));
  const media = [
    ...libraryOutcome.value,
    ...catalogue.filter((item) => !ownedIds.has(item.id)),
  ];

  const people = peopleOutcome.value;
  const users = usersOutcome.value;

  const health = describeSearchHealth({
    results: { media, people, users },
    catalogueFailed: !catalogueOutcome.ok,
    anySourceFailed:
      !libraryOutcome.ok || !catalogueOutcome.ok || !peopleOutcome.ok || !usersOutcome.ok,
    catalogueError: catalogueOutcome.ok ? null : catalogueOutcome.error,
  });

  return health.ok
    ? { success: true, results: { media, people, users } }
    : { success: false, error: health.error };
};
