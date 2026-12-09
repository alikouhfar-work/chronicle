/**
 * One flattened row in the palette.
 *
 * `kind` decides what the row can do (open, add) and which glyph it carries, so the
 * component never infers intent from a string. `href` is precomputed in the lib layer
 * because it is the same mapping for the row and the keyboard Enter handler — two
 * places computing a route is how they drift.
 */
export type PaletteEntryKind = 'tracked' | 'catalogue' | 'person' | 'user' | 'destination';

export type PaletteGroup =
  | 'In your library'
  | 'Catalogue'
  | 'Cast & crew'
  | 'People on Chronicle'
  | 'Jump to';

export type PaletteEntry = {
  id: string;
  kind: PaletteEntryKind;
  group: PaletteGroup;
  title: string;
  meta: string;
  href: string;
  /** TMDB/CDN path or absolute URL, when the row has artwork. */
  posterPath?: string | null;
  /** Present for media rows only; adding to the library needs it. */
  tmdbId?: number;
  mediaType?: 'movie' | 'tv';
  /** Keyboard hint for static destinations (`G L`). */
  shortcut?: string;
};
