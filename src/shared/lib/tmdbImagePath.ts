/**
 * The one contract for `/api/images/<size>/<file>`.
 *
 * The image proxy route and `getTmdbImageUrl` both derive their URL from here, so a
 * size the route rejects can never be a size the app builds. Parsing is deliberately
 * strict: these segments arrive from the network, and the handler turns them into an
 * upstream URL — a traversal segment or a foreign extension is a 404, not a fetch.
 */

/** Exactly TMDB's own size segments (`TmdbImageSize` in `infra/tmdb/types`). */
export const TMDB_IMAGE_SEGMENT_SIZES = [
  'w45',
  'w92',
  'w154',
  'w185',
  'w300',
  'w342',
  'w500',
  'w780',
  'w1280',
  'original',
] as const;

export type TmdbImageSegmentSize = (typeof TMDB_IMAGE_SEGMENT_SIZES)[number];

export type TmdbImageSegments = {
  size: TmdbImageSegmentSize;
  file: string;
};

/** TMDB filenames are content hashes: letters, digits, `_` and `-`, then the extension. */
const FILE_PATTERN = /^[A-Za-z0-9_-]{1,120}\.(?:jpe?g|png|webp)$/;

export const isTmdbImageSegmentSize = (value: string): value is TmdbImageSegmentSize =>
  (TMDB_IMAGE_SEGMENT_SIZES as readonly string[]).includes(value);

export const buildTmdbImageSrc = (size: TmdbImageSegmentSize, file: string): string =>
  `/api/images/${size}/${encodeURIComponent(file)}`;

/** Returns null for anything that is not exactly `<allowed size>/<safe filename>`. */
export const parseTmdbImageSegments = (segments: string[]): TmdbImageSegments | null => {
  if (segments.length !== 2) return null;
  const [size, file] = segments;
  if (!size || !file) return null;
  if (!isTmdbImageSegmentSize(size)) return null;
  if (!FILE_PATTERN.test(file)) return null;
  return { size, file };
};
