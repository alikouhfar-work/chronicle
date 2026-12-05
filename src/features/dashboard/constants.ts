import { IconDeviceTv, IconHourglass, IconMovie, IconRepeat } from '@tabler/icons-react';
import type { LedgerRow } from '@/features/dashboard/types/ledgerCell';

/** Page header copy. Owned here so the route and its shell cannot disagree. */
export const DASHBOARD_PAGE_COPY = {
  eyebrow: 'Your Entertainment Hub',
  title: 'Track what you love, effortlessly.',
  description:
    'Keep track of series progress, record your movie watches, and stay updated on upcoming release seasons.',
} as const;

/**
 * The hero's own copy. The heading lives here rather than in the route because the
 * hero — not `PageShell` — renders the page's `h1`.
 */
export const DASHBOARD_HERO_COPY = {
  eyebrow: 'Your entertainment hub',
  heading: 'Track what you love, effortlessly.',
  standfirst:
    'Deep breath. Let’s dive into the world of television and films — your watch history, your backlog, and everything you are about to start.',
  scrollHint: 'Your shelf',
  /** Attribution over the curtain. Naming the source is what makes it a fact. */
  curtainContext: {
    tv: (season: number, episode: number): string => `S${season} · Episode ${episode}`,
    movie: 'Latest addition',
  },
  figureLabel: 'Total watch time',
  figureCaption: 'across series and films',
  coverageLabel: 'Episodes watched',
  aheadOfBroadcast: 'Ahead of broadcast',
  nothingAired: 'Nothing has aired yet — coverage appears once episodes land.',
  backlogLabel: 'Backlog',
  empty: {
    title: 'Your shelf is empty',
    description:
      'Search TMDB and add a series or film to start tracking. These figures fill in as you watch.',
    action: 'Find something to watch',
  },
} as const;

/**
 * The hero ledger: identity, label, glyph. Distinct sections take distinct
 * glyphs so the strip is scannable — the hourglass is the only warning-shaped
 * row and it earns the tone (see `buildLedgerCells`).
 */
export const DASHBOARD_LEDGER_ROWS: readonly LedgerRow[] = [
  { id: 'series', label: 'Series', icon: IconDeviceTv },
  { id: 'films', label: 'Films', icon: IconMovie },
  { id: 'backlog', label: 'Backlog', icon: IconHourglass },
  { id: 'rewatches', label: 'Rewatches', icon: IconRepeat },
] as const;

/** Cell hints. Literal fragments only; counts are composed in `heroFigures`. */
export const DASHBOARD_HERO_LEDGER_HINTS = {
  series: 'tracked',
  filmsWatched: 'watched',
  backlogClear: 'nothing owed',
  rewatchNone: 'none yet',
  rewatchSuffix: 'logged again',
} as const;
