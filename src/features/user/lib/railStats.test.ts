import { describe, expect, it } from 'vitest';
import { buildRailStats } from './railStats';
import type { ProfileStats } from '@/features/user/types/profileStats';

const stats = (overrides: Partial<ProfileStats> = {}): ProfileStats => ({
  filmCount: 0,
  seriesCount: 0,
  completedTitles: 0,
  inProgressSeries: 0,
  episodesWatched: 0,
  minutesWatched: 0,
  averageRating: null,
  ratedFilms: 0,
  ...overrides,
});

describe('buildRailStats', () => {
  it('formats the real demo library', () => {
    const rail = buildRailStats(
      stats({ filmCount: 7, seriesCount: 6, episodesWatched: 71, minutesWatched: 3157 }),
    );

    expect(rail).toEqual({ films: '7', series: '6', episodes: '71', watched: '2d 4h 37m' });
  });

  it('separates thousands so a large library cannot read as a small one', () => {
    expect(buildRailStats(stats({ episodesWatched: 1234 })).episodes).toBe('1,234');
  });

  it('shows an em dash rather than 0m for a fresh account', () => {
    // "0m" reads like a failed measurement; the dash reads like a fact about a
    // library that has not started yet.
    expect(buildRailStats(stats()).watched).toBe('—');
  });
});
