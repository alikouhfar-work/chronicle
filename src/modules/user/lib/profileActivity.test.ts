import { describe, expect, it } from 'vitest';
import { buildProfileActivity } from './profileActivity';
import type { EpisodeWatchBatch } from './profileActivity';

const batch = (overrides: Partial<EpisodeWatchBatch> = {}): EpisodeWatchBatch => ({
  showId: 'show-1',
  tmdbId: 94997,
  showName: 'House of the Dragon',
  posterPath: '/poster.jpg',
  seasonNumber: 1,
  episodeNumber: 1,
  watchedAt: new Date('2026-11-20T12:00:00.000Z'),
  totalEpisodes: 26,
  totalWatched: 1,
  ...overrides,
});

const film = (overrides: Partial<Parameters<typeof buildProfileActivity>[1][number]> = {}) => ({
  tmdbId: 693134,
  title: 'Dune: Part Two',
  posterPath: '/dune.jpg',
  runtime: 167,
  completedAt: new Date('2026-11-20T12:00:00.000Z'),
  ...overrides,
});

describe('buildProfileActivity', () => {
  it('collapses a same-day batch for one show into a single row', () => {
    // The real defect this prevents: a whole season marked watched in one action
    // produced forty identical rows and buried every other event.
    const items = buildProfileActivity(
      Array.from({ length: 8 }, (_, index) =>
        batch({ episodeNumber: index + 1, totalWatched: 8, totalEpisodes: 8 }),
      ),
      [],
      6,
    );

    expect(items).toHaveLength(1);
    // The sheet's own phrasing: "12 of 12 episodes", not a "whole run" gloss.
    expect(items[0]?.detail).toBe('8 of 8 episodes');
  });

  it('keeps two different days as two events', () => {
    const items = buildProfileActivity(
      [
        batch({ episodeNumber: 1, watchedAt: new Date('2026-11-20T12:00:00.000Z'), totalWatched: 2 }),
        batch({ episodeNumber: 2, watchedAt: new Date('2026-11-26T12:00:00.000Z'), totalWatched: 2 }),
      ],
      [],
      6,
    );

    expect(items).toHaveLength(2);
    expect(items[0]?.at.toISOString()).toContain('2026-11-26');
  });

  it('calls a fully watched show a finished series and a partial batch episodes', () => {
    const finished = buildProfileActivity(
      [batch({ totalWatched: 12, totalEpisodes: 12 })],
      [],
      6,
    );
    const partial = buildProfileActivity([batch({ totalWatched: 3, totalEpisodes: 12 })], [], 6);

    expect(finished[0]?.kind).toBe('series');
    expect(partial[0]?.kind).toBe('episodes');
  });

  it('orders films and watches together, newest first', () => {
    const items = buildProfileActivity(
      [batch({ watchedAt: new Date('2026-11-20T12:00:00.000Z') })],
      [film({ completedAt: new Date('2026-11-26T12:00:00.000Z') })],
      6,
    );

    expect(items.map((item) => item.kind)).toEqual(['film', 'episodes']);
  });

  it('renames a single-episode batch to its SxxExx code', () => {
    const items = buildProfileActivity(
      [batch({ seasonNumber: 2, episodeNumber: 4, totalWatched: 1, totalEpisodes: 26 })],
      [],
      6,
    );

    expect(items[0]?.episodeLabel).toBe('S02E04');
    expect(items[0]?.detail).toBe('S02E04');
  });

  it('drops a row whose watch has no timestamp rather than inventing a date', () => {
    const items = buildProfileActivity([batch({ watchedAt: null })], [], 6);
    expect(items).toEqual([]);
  });

  it('respects the limit', () => {
    const items = buildProfileActivity(
      [],
      Array.from({ length: 9 }, (_, index) =>
        film({ tmdbId: index, completedAt: new Date(Date.UTC(2026, 0, index + 1)) }),
      ),
      6,
    );

    expect(items).toHaveLength(6);
  });
});
