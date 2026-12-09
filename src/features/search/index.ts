/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Client-safe catalogue search: the palette's pure entry builders and result
 * types. The TMDB reads live in `server.ts`.
 */
export type { TrackedSearchResult } from './types/unifiedSearch';
export type { PaletteEntry, PaletteEntryKind, PaletteGroup } from './types/paletteEntry';
export { groupPaletteEntries, idleEntries, buildPaletteEntries } from './lib/paletteEntries';
export type {
  PaletteDestination,
  PaletteResults,
  PaletteSearchResult,
} from './types/paletteSearch';
