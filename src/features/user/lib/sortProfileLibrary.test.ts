import { describe, expect, it } from 'vitest';
import { sortProfileLibrary } from './sortProfileLibrary';
import type { ProfileLibraryItem } from '@/features/user/types/profileLibrary';

const item = (overrides: Partial<ProfileLibraryItem>): ProfileLibraryItem => ({
  id: 'id',
  tmdbId: 1,
  name: 'Title',
  posterPath: null,
  mediaType: 'movie',
  year: 2020,
  status: null,
  rating: null,
  ...overrides,
});

describe('sortProfileLibrary', () => {
  it('keeps the server order for recent', () => {
    const items = [item({ id: 'b', name: 'Beta' }), item({ id: 'a', name: 'Alpha' })];
    expect(sortProfileLibrary(items, 'recent').map((entry) => entry.id)).toEqual(['b', 'a']);
  });

  it('orders by title without mutating the input', () => {
    const items = [item({ id: 'b', name: 'Beta' }), item({ id: 'a', name: 'Alpha' })];
    const sorted = sortProfileLibrary(items, 'title');

    expect(sorted.map((entry) => entry.name)).toEqual(['Alpha', 'Beta']);
    expect(items.map((entry) => entry.name)).toEqual(['Beta', 'Alpha']);
  });

  it('ranks rated titles highest-first and sinks unrated ones last', () => {
    const items = [
      item({ id: 'none' }),
      item({ id: 'one', rating: 3 }),
      item({ id: 'five', rating: 5 }),
      item({ id: 'series', mediaType: 'tv' }),
    ];

    expect(sortProfileLibrary(items, 'rating').map((entry) => entry.id)).toEqual([
      'five',
      'one',
      'none',
      'series',
    ]);
  });
});
