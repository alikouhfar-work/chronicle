import { describe, expect, it } from 'vitest';
import { buildPaletteEntries, groupPaletteEntries, idleEntries } from '@/features/discovery/search/lib/paletteEntries';
import type { PaletteResults } from '@/features/discovery/search/types/paletteSearch';

const media = (overrides: Partial<PaletteResults['media'][number]> & { id: number; name: string }) =>
  ({
    mediaType: 'movie' as const,
    posterPath: '/p.jpg',
    releaseDate: '2024-03-01',
    isTracked: false,
    ...overrides,
  }) as PaletteResults['media'][number];

const results = (overrides: Partial<PaletteResults> = {}): PaletteResults => ({
  media: [],
  people: [],
  users: [],
  ...overrides,
});

describe('buildPaletteEntries', () => {
  it('ranks tracked titles above catalogue ones', () => {
    // The palette's primary question is "do I own this", so a title already in the
    // library must be reachable before one that is not. Reversing this order would
    // still render a plausible list, which is why it is asserted rather than assumed.
    const entries = buildPaletteEntries(
      results({
        media: [
          media({ id: 1, name: 'Catalogue Film', isTracked: false }),
          media({ id: 2, name: 'Owned Film', isTracked: true }),
        ],
      }),
      'film',
    );

    expect(entries.map((entry) => entry.title)).toEqual(['Owned Film', 'Catalogue Film']);
    expect(entries[0]?.kind).toBe('tracked');
    expect(entries[1]?.kind).toBe('catalogue');
  });

  it('groups tracked and catalogue hits separately', () => {
    const entries = buildPaletteEntries(
      results({
        media: [
          media({ id: 1, name: 'A', isTracked: true }),
          media({ id: 2, name: 'B', isTracked: false }),
        ],
      }),
      // A query that matches no static destination, so only the media groups appear.
      'owned-and-unowned',
    );

    expect(groupPaletteEntries(entries).map((bucket) => bucket.group)).toEqual([
      'In your library',
      'Catalogue',
    ]);
  });

  it('omits empty groups rather than rendering a header with nothing under it', () => {
    const entries = buildPaletteEntries(results({ media: [media({ id: 1, name: 'Only', isTracked: true })] }), 'only');

    const groups = groupPaletteEntries(entries);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.group).toBe('In your library');
  });

  it('builds a library href for media and a profile href for users', () => {
    const entries = buildPaletteEntries(
      results({
        media: [media({ id: 42, name: 'Solo', isTracked: true })],
        users: [{ id: 'u1', username: 'mira', name: 'Mira', image: null, isFollowed: false }],
      }),
      'solo',
    );

    expect(entries.find((entry) => entry.kind === 'tracked')?.href).toBe('/library/movie/42');
    expect(entries.find((entry) => entry.kind === 'user')?.href).toBe('/user/mira');
  });

  it('derives meta from the release year, and degrades when the date is missing', () => {
    const entries = buildPaletteEntries(
      results({
        media: [
          media({ id: 1, name: 'Dated', releaseDate: '1999-10-15', isTracked: true }),
          media({ id: 2, name: 'Undated', releaseDate: '', isTracked: true }),
        ],
      }),
      'dated',
    );

    expect(entries[0]?.meta).toBe('1999 · Film');
    // No year means the label alone, never "undefined · Film".
    expect(entries[1]?.meta).toBe('Film');
  });

  it('offers a destination only when it matches the query', () => {
    // A query of "dune" must not rank "Notes" above a film result.
    const entries = buildPaletteEntries(results(), 'dune');
    expect(entries.filter((entry) => entry.kind === 'destination')).toHaveLength(0);

    const matching = buildPaletteEntries(results(), 'lib');
    expect(matching.some((entry) => entry.title === 'Library')).toBe(true);
  });
});

describe('idleEntries', () => {
  it('offers the static destinations and nothing else', () => {
    // The idle state costs no request, so it must be satisfiable from constants.
    const entries = idleEntries();

    expect(entries.length).toBeGreaterThan(0);
    expect(entries.every((entry) => entry.kind === 'destination')).toBe(true);
    expect(entries.every((entry) => entry.group === 'Jump to')).toBe(true);
  });

  it('includes the notifications page, which replaced the header bell', () => {
    expect(idleEntries().some((entry) => entry.href === '/notifications')).toBe(true);
  });
});
