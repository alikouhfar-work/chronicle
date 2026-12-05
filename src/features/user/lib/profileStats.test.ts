import { describe, expect, it } from 'vitest';
import { buildProfileStatCells } from './profileStats';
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

const valueOf = (cells: ReturnType<typeof buildProfileStatCells>, id: string): string =>
  cells.find((cell) => cell.id === id)?.value ?? '';

describe('buildProfileStatCells', () => {
  it('renders the four cells in reading order', () => {
    expect(buildProfileStatCells(stats()).map((cell) => cell.id)).toEqual([
      'films',
      'series',
      'episodes',
      'time',
    ]);
  });

  it('formats counts with thousands separators and time through formatMinutes', () => {
    const cells = buildProfileStatCells(
      stats({ filmCount: 1234, episodesWatched: 812, minutesWatched: 90 }),
    );

    expect(valueOf(cells, 'films')).toBe('1,234');
    expect(valueOf(cells, 'episodes')).toBe('812');
    expect(valueOf(cells, 'time')).toBe('1h 30m');
  });

  it('shows an em dash rather than 0m when nothing has been watched', () => {
    expect(valueOf(buildProfileStatCells(stats()), 'time')).toBe('—');
  });

  it('names the in-progress series count under the series total', () => {
    const cells = buildProfileStatCells(stats({ seriesCount: 4, inProgressSeries: 2 }));
    expect(cells.find((cell) => cell.id === 'series')?.hint).toBe('2 in progress');
  });
});
