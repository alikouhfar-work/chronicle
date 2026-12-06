import type { PaletteDestination, PaletteResults } from '@/features/discovery/search/types/paletteSearch';
import type { PaletteEntry } from '@/features/discovery/search/types/paletteEntry';

/** Static destinations, in the order the palette offers them. */
export const PALETTE_DESTINATIONS: readonly PaletteDestination[] = [
  { href: '/', label: 'Dashboard', description: 'Your week in watching', shortcut: 'G D' },
  { href: '/library', label: 'Library', description: 'Everything you track', shortcut: 'G L' },
  { href: '/notes', label: 'Notes', description: 'Private notes and ratings', shortcut: 'G N' },
  { href: '/notifications', label: 'Notifications', description: 'Mentions, replies and follows', shortcut: 'G I' },
  { href: '/settings/profile', label: 'Profile settings', description: 'Handle, visibility, session', shortcut: 'G S' },
];

const MEDIA_LIMIT = 6;
const PEOPLE_LIMIT = 4;
const USERS_LIMIT = 3;

/** Year from a TMDB date string, or null when the date is missing/unparseable. */
const yearOf = (date: string | undefined): string | null => {
  const year = date?.slice(0, 4);
  return year && /^\d{4}$/.test(year) ? year : null;
};

/**
 * Flattens the three corpora into one keyboard-navigable list.
 *
 * Flat, not nested, because arrow-key navigation must move through rows in reading
 * order across group boundaries. A nested structure forces the key handler to know
 * about groups, and that is where palette focus bugs live. Group headers are derived
 * from each entry's `group` at render time.
 *
 * Tracked titles come first: the palette's primary job is answering "do I own this",
 * so the user's own copy must be one keystroke away.
 */
export const buildPaletteEntries = (results: PaletteResults, query: string): PaletteEntry[] => {
  const tracked = results.media.filter((item) => item.isTracked).slice(0, MEDIA_LIMIT);
  const catalogue = results.media.filter((item) => !item.isTracked).slice(0, MEDIA_LIMIT);

  const toMediaEntry = (item: (typeof results.media)[number], kind: 'tracked' | 'catalogue'): PaletteEntry => {
    const year = 'releaseDate' in item ? yearOf(item.releaseDate) : yearOf(item.firstAirDate);
    const label = item.mediaType === 'movie' ? 'Film' : 'Series';
    return {
      id: `media-${item.mediaType}-${item.id}`,
      kind,
      group: kind === 'tracked' ? 'In your library' : 'Catalogue',
      title: item.name,
      meta: year ? `${year} · ${label}` : label,
      href: `/library/${item.mediaType}/${item.id}`,
      posterPath: item.posterPath || null,
      tmdbId: item.id,
      mediaType: item.mediaType,
    };
  };

  const entries: PaletteEntry[] = [
    ...tracked.map((item) => toMediaEntry(item, 'tracked')),
    ...catalogue.map((item) => toMediaEntry(item, 'catalogue')),
    ...results.people.slice(0, PEOPLE_LIMIT).map((person) => ({
      id: `person-${person.id}`,
      kind: 'person' as const,
      group: 'Cast & crew' as const,
      title: person.name,
      meta: person.knownForDepartment,
      href: `/person/${person.id}`,
      posterPath: person.profilePath,
      tmdbId: person.id,
    })),
    ...results.users.slice(0, USERS_LIMIT).map((user) => ({
      id: `user-${user.id}`,
      kind: 'user' as const,
      group: 'People on Chronicle' as const,
      title: `@${user.username}`,
      meta: user.name ?? 'Public profile',
      href: `/user/${user.username}`,
      posterPath: user.image,
    })),
  ];

  // Destinations are offered only when they match the query. A palette that ranked
  // "Notes" above a film for the query "dune" would be actively worse than no
  // destinations at all.
  const normalised = query.trim().toLowerCase();
  const destinations = PALETTE_DESTINATIONS.filter(
    (destination) =>
      normalised.length > 0 &&
      (destination.label.toLowerCase().includes(normalised) ||
        destination.description.toLowerCase().includes(normalised)),
  ).map((destination) => ({
    id: `destination-${destination.href}`,
    kind: 'destination' as const,
    group: 'Jump to' as const,
    title: destination.label,
    meta: destination.description,
    href: destination.href,
    shortcut: destination.shortcut,
  }));

  return [...entries, ...destinations];
};

/** Destinations alone, for the empty-query state. */
export const idleEntries = (): PaletteEntry[] =>
  PALETTE_DESTINATIONS.map((destination) => ({
    id: `destination-${destination.href}`,
    kind: 'destination',
    group: 'Jump to',
    title: destination.label,
    meta: destination.description,
    href: destination.href,
    shortcut: destination.shortcut,
  }));

const GROUP_ORDER = ['In your library', 'Catalogue', 'Cast & crew', 'People on Chronicle', 'Jump to'] as const;

/** Group buckets in render order, dropping the ones with no entries. */
export const groupPaletteEntries = (
  entries: PaletteEntry[],
): Array<{ group: string; entries: PaletteEntry[] }> =>
  GROUP_ORDER.map((group) => ({
    group,
    entries: entries.filter((entry) => entry.group === group),
  })).filter((bucket) => bucket.entries.length > 0);
