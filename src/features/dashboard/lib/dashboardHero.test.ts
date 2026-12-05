import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { TrackedShow } from '@/features/show';
import type { TrackedMovie } from '@/features/movie';
import { computeWatchStats } from '@/features/dashboard/lib/watchStats';
import { backlogLine, buildLedgerCells } from '@/features/dashboard/lib/heroFigures';
import { pickHeroCurtain } from '@/features/dashboard/lib/heroCurtain';
import { DASHBOARD_LEDGER_ROWS } from '@/features/dashboard/constants';

const NOW = new Date('2026-12-01T12:00:00Z');
const past = new Date('2026-01-01T00:00:00Z');
const future = new Date('2027-01-01T00:00:00Z');

type EpisodeSpec = { runtime: number | null; airDate: Date | null; watched: boolean };

const show = (
  name: string,
  seasons: { seasonNumber: number; episodes: EpisodeSpec[] }[],
  rewatchCount = 0,
): TrackedShow =>
  ({
    id: name,
    tmdbId: 1,
    name,
    overview: '',
    posterPath: null,
    backdropPath: null,
    firstAirDate: null,
    lastAirDate: null,
    lastSyncedAt: NOW,
    status: 'Ended',
    numberOfSeasons: seasons.length,
    numberOfEpisodes: 0,
    inProduction: false,
    rewatchCount,
    genres: [],
    tracking: null,
    seasons: seasons.map((season, seasonIndex) => ({
      id: `${name}-s${season.seasonNumber}`,
      name: `Season ${season.seasonNumber}`,
      showId: name,
      seasonNumber: season.seasonNumber,
      episodeCount: season.episodes.length,
      rewatchCount: 0,
      airDate: past,
      episodes: season.episodes.map((episode, episodeIndex) => ({
        id: `${name}-s${season.seasonNumber}e${episodeIndex}`,
        tmdbId: 1,
        episodeNumber: episodeIndex + 1,
        name: `E${episodeIndex + 1}`,
        overview: '',
        runtime: episode.runtime,
        airDate: episode.airDate,
        rewatchCount: 0,
        tracking: { id: `t-${seasonIndex}-${episodeIndex}`, watched: episode.watched, watchedAt: null, rating: null },
      })),
    })),
  }) as TrackedShow;

const movie = (name: string, status: 'COMPLETED' | 'WATCHING', runtime = 120, rewatchCount = 0): TrackedMovie =>
  ({
    id: name,
    tmdbId: 1,
    name,
    genres: [],
    overview: '',
    releaseDate: past,
    posterPath: null,
    backdropPath: null,
    runtime,
    rewatchCount,
    tracking: { id: `t-${name}`, status, addedAt: past, startedAt: null },
  }) as TrackedMovie;

const watched = (runtime: number): EpisodeSpec => ({ runtime, airDate: past, watched: true });
const unwatched = (runtime: number): EpisodeSpec => ({ runtime, airDate: past, watched: false });
const upcoming = (runtime: number): EpisodeSpec => ({ runtime, airDate: future, watched: false });

describe('computeWatchStats', () => {
  it('counts watched over aired, not completed titles over total titles', () => {
    // The metric this replaced reported 0% here: one series two episodes in and
    // one film watched is 2 COMPLETED rows out of 2 titles only if you count
    // statuses; by progress the library is 2 of 2 aired episodes.
    const stats = computeWatchStats(
      [show('a', [{ seasonNumber: 1, episodes: [watched(40), unwatched(40)] }])],
      [movie('m', 'COMPLETED')],
      NOW,
    );

    expect(stats.episodesWatched).toBe(1);
    expect(stats.episodesAired).toBe(2);
    expect(stats.watchedPercent).toBe(50);
    expect(stats.filmsWatched).toBe(1);
  });

  it('excludes season 0 extras from both sides of the ratio', () => {
    // One measured library carried 93 extras among 210 rows. Counting them
    // reported a 135-episode backlog where the truth was 42.
    const stats = computeWatchStats(
      [
        show('a', [
          { seasonNumber: 0, episodes: [unwatched(30), unwatched(30), unwatched(30)] },
          { seasonNumber: 1, episodes: [watched(40), unwatched(40)] },
        ]),
      ],
      [],
      NOW,
    );

    expect(stats.episodesAired).toBe(2);
    expect(stats.backlogEpisodes).toBe(1);
    expect(stats.watchedPercent).toBe(50);
  });

  it('leaves unaired episodes out of coverage and out of the backlog', () => {
    const stats = computeWatchStats(
      [show('a', [{ seasonNumber: 1, episodes: [watched(40), unwatched(40), upcoming(40)] }])],
      [],
      NOW,
    );

    expect(stats.episodesAired).toBe(2);
    expect(stats.backlogEpisodes).toBe(1);
    expect(stats.watchedPercent).toBe(50);
  });

  it('clamps the ratio and flags when watched exceeds aired', () => {
    // A show tracked into a season that has not finished broadcasting marks
    // *unaired* episodes watched, so watched can exceed aired. A naive division
    // renders 150%; the rail must never show that.
    const stats = computeWatchStats(
      [
        show('a', [
          {
            seasonNumber: 1,
            episodes: [
              watched(40),
              watched(40),
              { runtime: 40, airDate: future, watched: true },
            ],
          },
        ]),
      ],
      [],
      NOW,
    );

    expect(stats.episodesWatched).toBe(3);
    expect(stats.episodesAired).toBe(2);
    expect(stats.aheadOfBroadcast).toBe(true);
    expect(stats.watchedPercent).toBe(100);
  });

  it('treats a film with a logged watch as watched even without a status', () => {
    const stats = computeWatchStats([], [movie('m', 'WATCHING', 120, 1)], NOW);

    expect(stats.filmsWatched).toBe(1);
    expect(stats.filmMinutes).toBe(120);
  });

  it('sums runtime from real episode and film rows, never a default', () => {
    const stats = computeWatchStats(
      [
        show('a', [
          { seasonNumber: 1, episodes: [{ runtime: null, airDate: past, watched: true }, unwatched(50)] },
        ]),
      ],
      [movie('m', 'COMPLETED', 95)],
      NOW,
    );

    // An unknown runtime contributes 0, not a fabricated 120.
    expect(stats.episodeMinutes).toBe(0);
    expect(stats.filmMinutes).toBe(95);
    expect(stats.totalMinutes).toBe(95);
  });

  it('reports an empty shelf rather than a zero-percent library', () => {
    const stats = computeWatchStats([], [], NOW);

    expect(stats.isEmpty).toBe(true);
    expect(stats.episodesAired).toBe(0);
    expect(stats.totalMinutes).toBe(0);
  });

  it('counts rewatches from both media kinds', () => {
    const stats = computeWatchStats(
      [show('a', [{ seasonNumber: 1, episodes: [watched(40)] }], 2)],
      [movie('m', 'COMPLETED', 100, 3)],
      NOW,
    );

    expect(stats.rewatchCount).toBe(5);
  });
});

describe('buildLedgerCells', () => {
  it('fills every declared row, in the declared order', () => {
    const stats = computeWatchStats([], [], NOW);
    const cells = buildLedgerCells(stats, DASHBOARD_LEDGER_ROWS);

    expect(cells.map((cell) => cell.id)).toEqual(['series', 'films', 'backlog', 'rewatches']);
  });

  it('only tones the backlog, and only while it is owed', () => {
    const owed = computeWatchStats(
      [show('a', [{ seasonNumber: 1, episodes: [unwatched(42)] }])],
      [],
      NOW,
    );
    const clear = computeWatchStats(
      [show('a', [{ seasonNumber: 1, episodes: [watched(42)] }])],
      [],
      NOW,
    );

    const owedCells = buildLedgerCells(owed, DASHBOARD_LEDGER_ROWS);
    const clearCells = buildLedgerCells(clear, DASHBOARD_LEDGER_ROWS);

    expect(owedCells.filter((cell) => cell.tone === 'warning').map((cell) => cell.id)).toEqual([
      'backlog',
    ]);
    expect(clearCells.filter((cell) => cell.tone === 'warning')).toEqual([]);
  });

  it('keeps a zero row on the board instead of hiding it', () => {
    const cells = buildLedgerCells(
      computeWatchStats([show('a', [{ seasonNumber: 1, episodes: [watched(40)] }])], [], NOW),
      DASHBOARD_LEDGER_ROWS,
    );

    const rewatches = cells.find((cell) => cell.id === 'rewatches');
    expect(rewatches?.value).toBe('0');
    expect(rewatches?.hint).toBe('none yet');
  });
});

describe('backlogLine', () => {
  it('names the empty denominator instead of claiming progress', () => {
    expect(backlogLine(computeWatchStats([], [], NOW))).toContain('Nothing has aired yet');
  });

  it('says nothing is owed when every aired episode is watched', () => {
    const stats = computeWatchStats(
      [show('a', [{ seasonNumber: 1, episodes: [watched(40)] }])],
      [],
      NOW,
    );

    expect(backlogLine(stats)).toContain('Nothing owed');
  });

  it('pluralises a one-episode backlog', () => {
    const stats = computeWatchStats(
      [show('a', [{ seasonNumber: 1, episodes: [watched(40), unwatched(42)] }])],
      [],
      NOW,
    );

    expect(backlogLine(stats)).toContain('1 episode');
    expect(backlogLine(stats)).not.toContain('1 episodes');
  });
});

describe('pickHeroCurtain', () => {
  const withArt = (name: string, addedAt: Date, backdropPath: string | null = '/b.jpg') =>
    ({ ...show(name, [{ seasonNumber: 1, episodes: [watched(40)] }]), backdropPath, tracking: { id: `t-${name}`, status: 'WATCHING', addedAt, startedAt: null } }) as TrackedShow;

  it('picks the most recently added title, not the most watched', () => {
    // Ranking by activity would open the hero on last night's episode, which the
    // ledger below already reports. The hero is a statement about the shelf.
    const older = withArt('older', new Date('2026-01-01'));
    const newer = withArt('newer', new Date('2026-06-01'));

    expect(pickHeroCurtain([older, newer], [])?.title).toBe('newer');
    expect(pickHeroCurtain([newer, older], [])?.title).toBe('newer');
  });

  it('walks past a title with no artwork instead of inventing a gradient', () => {
    const noArt = withArt('no-art', new Date('2026-09-01'), null);
    const withBackdrop = withArt('has-art', new Date('2026-01-01'));

    expect(pickHeroCurtain([noArt, withBackdrop], [])?.title).toBe('has-art');
  });

  it('returns null when nothing carries artwork, so the hero renders a plain wash', () => {
    expect(pickHeroCurtain([withArt('bare', new Date('2026-01-01'), null)], [])).toBeNull();
  });

  it('links to the title and names the furthest watched episode', () => {
    const seasons = [
      {
        id: 's1',
        name: 'Season 1',
        showId: 'Dragon',
        seasonNumber: 1,
        episodeCount: 1,
        rewatchCount: 0,
        airDate: past,
        episodes: [
          { id: 'a1', tmdbId: 1, episodeNumber: 1, name: 'A1', overview: '', runtime: 40, airDate: past, rewatchCount: 0, tracking: { id: 'ta1', watched: true, watchedAt: null, rating: null } },
        ],
      },
      {
        id: 's2',
        name: 'Season 2',
        showId: 'Dragon',
        seasonNumber: 2,
        episodeCount: 2,
        rewatchCount: 0,
        airDate: past,
        episodes: [
          { id: 'e1', tmdbId: 1, episodeNumber: 1, name: 'E1', overview: '', runtime: 40, airDate: past, rewatchCount: 0, tracking: { id: 't1', watched: true, watchedAt: null, rating: null } },
          { id: 'e2', tmdbId: 2, episodeNumber: 2, name: 'E2', overview: '', runtime: 40, airDate: past, rewatchCount: 0, tracking: { id: 't2', watched: true, watchedAt: null, rating: null } },
        ],
      },
    ];

    const curated = {
      ...withArt('Dragon', new Date('2026-05-01')),
      tmdbId: 94997,
      seasons,
    } as unknown as TrackedShow;

    const curtain = pickHeroCurtain([curated], []);

    expect(curtain?.href).toBe('/library/tv/94997');
    expect(curtain?.context).toContain('S2');
    expect(curtain?.context).toContain('Episode 2');
  });
});

/**
 * Source-level guards on the hero. Each pins a defect the redesign removed, so a
 * later edit cannot quietly reintroduce it.
 */
const ROOT = process.cwd();

/**
 * Comments are stripped before matching. A rule that greps for `glass-card`
 * would otherwise flag the doc comment explaining why nesting one is wrong —
 * and the tempting "fix" is to delete the explanation, keeping the bug.
 */
const stripComments = (source: string): string =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

const read = (path: string): string => stripComments(readFileSync(join(ROOT, path), 'utf8'));

const heroFiles = [
  'src/features/dashboard/components/DashboardHero.tsx',
  'src/features/dashboard/components/DashboardHeroShell.tsx',
  'src/features/dashboard/components/DashboardHeroCurtain.tsx',
  'src/features/dashboard/components/DashboardHeroIntro.tsx',
  'src/features/dashboard/components/DashboardHeroCoverage.tsx',
  'src/features/dashboard/components/DashboardHeroEmpty.tsx',
  'src/features/dashboard/components/DashboardHeroLedger.tsx',
  'src/features/dashboard/components/DashboardHeroLedgerCell.tsx',
  'src/features/dashboard/components/DashboardHeroSkeleton.tsx',
];

describe('hero contract', () => {
  it('renders the page h1 inside the hero, exactly once per branch', () => {
    // The shell renders no heading for this route (`ownsHeading`), so the hero is
    // the only place the page can get one. Two files carry an `h1` because the hero
    // has two branches — populated and empty — and they are alternatives, never
    // rendered together. Zero would be a heading-less page.
    const headings = heroFiles.flatMap((file) =>
      [...read(file).matchAll(/<h1\b/g)].map(() => file),
    );

    expect(headings.sort()).toEqual([
      'src/features/dashboard/components/DashboardHeroEmpty.tsx',
      'src/features/dashboard/components/DashboardHeroIntro.tsx',
    ]);
  });

  it('never restates the shell description inside the hero', () => {
    // The shipped band printed DASHBOARD_PAGE_COPY.description again in smaller
    // type directly under the shell's own copy. Check the *call site*, not the
    // word: the copy object is legitimately still imported by the page.
    const offenders = heroFiles.filter((file) =>
      /<p[^>]*>\s*\{DASHBOARD_PAGE_COPY\.description\}/.test(read(file)),
    );

    expect(offenders).toEqual([]);
  });

  it('does not use the retired COMPLETED-over-titles completion metric', () => {
    const offenders = heroFiles.filter((file) => /completionRatePercent/.test(read(file)));

    expect(offenders).toEqual([]);
  });

  it('nests no frost layer and no second elevation', () => {
    // `.glass-*` already carries shadow-card/panel, and a `.glass-card` inside a
    // `.glass-panel` is two blurs stacked on one surface.
    const shell = read('src/features/dashboard/components/DashboardHeroShell.tsx');
    expect(shell).not.toMatch(/glass-card/);
    expect(shell).not.toMatch(/\bshadow-(?:card|panel|popover)\b/);

    const offenders = heroFiles.filter((file) => {
      const source = read(file);
      return (source.match(/glass-(?:card|panel)/g) ?? []).length > 1;
    });

    expect(offenders).toEqual([]);
  });

  it('stays a server component so the tree never hydrates', () => {
    // The band is a server component: a `'use client'` directive here would put
    // 900 episode rows through hydration for four static numbers.
    const offenders = heroFiles.filter((file) => /'use client'/.test(read(file)));

    expect(offenders).toEqual([]);
  });

  it('uses only motion utilities Tailwind actually emits', () => {
    // Tailwind v4 silently ignores a class it cannot resolve — `duration-fast`
    // is a `@theme` token, not a utility, so it emits nothing and the transition
    // silently runs at 0ms. Same silent-failure family as a typo'd `bg-*`.
    const offenders = heroFiles.flatMap((file) =>
      [...read(file).matchAll(/duration-(?!\[)([a-z][\w-]*)/g)]
        .filter((match) => !/^\d+$/.test(match[1] ?? ''))
        .map((match) => `${file}: duration-${match[1]}`),
    );

    expect(offenders).toEqual([]);
  });

  it('walks the show tree in one place only, never in a component', () => {
    // A derived figure walked a second time re-reads every episode row — the
    // class of bug that made the dashboard page call getTrackedShows() twice.
    // The walk belongs in the pure lib; components consume `WatchStats`.
    const walkers = [...heroFiles, 'src/features/dashboard/lib/watchStats.ts'].filter((file) =>
      /\.seasons\b/.test(read(file)),
    );

    expect(walkers).toEqual(['src/features/dashboard/lib/watchStats.ts']);
  });
});
