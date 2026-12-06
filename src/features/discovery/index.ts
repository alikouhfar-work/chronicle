
/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Everything below is what code OUTSIDE `src/features/discovery/` may import; this file
 * is the only legal entry point, and calling code must never deep-import an internal
 * file. The list was derived from real call sites, so it is the exported capability
 * set rather than the whole module, and internals stay unexported on purpose. Add a
 * re-export here only when a genuine external consumer needs it.
 */
export type { Credits, CreditsRaw } from './credit';
export { mapCredits } from './credit/mappers/mapCredits';
export type { PersonDetailsPageProps } from './person/types/personDetailsPage';

export type { Genre, GenreRaw } from './genre';
export type { TitleDetailsPageProps } from './search/types/titleDetails';
export type { TrackedSearchResult } from './search/types/unifiedSearch';
export type { PaletteEntry, PaletteEntryKind, PaletteGroup } from './search/types/paletteEntry';
export { groupPaletteEntries, idleEntries, buildPaletteEntries } from './search/lib/paletteEntries';
export type { PaletteDestination, PaletteResults, PaletteSearchResult } from './search/types/paletteSearch';
