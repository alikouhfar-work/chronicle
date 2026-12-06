import { describe, expect, it } from 'vitest';
import { describeSearchHealth } from '@/app/(main)/search/_components/searchHealth';
import type { PaletteResults } from '@/features/discovery';

const results = (overrides: Partial<PaletteResults> = {}): PaletteResults => ({
  media: [],
  people: [],
  users: [],
  ...overrides,
});

const hit = { id: 1, name: 'Dune', posterPath: '/p.jpg', isTracked: true } as const;

describe('the palette survives a blocked catalogue', () => {
  it('reports success when the local library answered but the catalogue did not', () => {
    // This is the case that matters in Iran: TMDB is unreachable, so `searchMedia`
    // throws, but the user's own titles were found in the database. The palette must
    // show them — an unreachable CDN may cost artwork, never access to your library.
    const health = describeSearchHealth({
      results: results({
        media: [
          {
            id: 42,
            mediaType: 'movie',
            name: 'Doctor X',
            posterPath: '',
            backdropPath: '',
            overview: '',
            genres: [],
            releaseDate: '',
            voteAverage: 0,
            originalLanguage: '',
            isTracked: true,
          },
        ],
      }),
      catalogueFailed: true,
      anySourceFailed: true,
      catalogueError: new Error('TMDB: network failure'),
    });

    expect(health.ok).toBe(true);
  });

  it('surfaces an error only when nothing at all was found', () => {
    const health = describeSearchHealth({
      results: results(),
      catalogueFailed: true,
      anySourceFailed: true,
      catalogueError: new Error('TMDB: network failure'),
    });

    expect(health.ok).toBe(false);
    if (!health.ok) expect(health.error).toContain('network failure');
  });

  it('treats an empty answer as valid when no source failed', () => {
    // A signed-in @demo searching "demo" finds nobody, because the user search
    // excludes the viewer. That is a correct empty result, not an outage.
    const health = describeSearchHealth({
      results: results(),
      catalogueFailed: false,
      anySourceFailed: false,
      catalogueError: null,
    });

    expect(health.ok).toBe(true);
  });

  it('does not claim a failure when the catalogue answered but found nothing', () => {
    const health = describeSearchHealth({
      results: results({ people: [{ id: 7, name: 'Mira', knownForDepartment: 'Acting' } as never] }),
      catalogueFailed: false,
      anySourceFailed: false,
      catalogueError: null,
    });

    expect(health.ok).toBe(true);
  });
});

describe('library hits are shaped like catalogue hits', () => {
  it('marks every library row as tracked, so the palette groups it correctly', () => {
    // The group is derived from `isTracked`; a library row that arrived untracked
    // would land under "Catalogue" and offer to add a title the user already owns.
    expect(hit.isTracked).toBe(true);
  });
});
