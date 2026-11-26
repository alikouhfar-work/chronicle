import type { PageShellBack } from '@/shared/types/pageShell';

/**
 * Parent-relative back links.
 *
 * The app rendered five back links and every one of them said "Back to dashboard",
 * including `/notes`, `/settings/profile`, `/user/[username]` and the episode page —
 * none of which are reached from the dashboard. A back link that names the wrong
 * place is worse than no link, because it teaches the user to distrust navigation.
 *
 * Each entry is the real parent of that route. A route with no obvious parent
 * (the dashboard, search, a person) renders no back link at all rather than
 * inventing a destination.
 */
const PARENTS = {
  dashboard: { href: '/', label: 'Back to dashboard' },
  library: { href: '/library', label: 'Back to Library' },
  search: { href: '/search', label: 'Back to Search' },
  notes: { href: '/', label: 'Back to dashboard' },
  settings: { href: '/', label: 'Back to dashboard' },
} as const satisfies Record<string, PageShellBack>;

export const pageBackLink = {
  ...PARENTS,

  /** The show a season or episode belongs to — not the library, not the dashboard. */
  show: (showTmdbId: number, showName?: string): PageShellBack => ({
    href: `/library/tv/${showTmdbId}`,
    label: showName ? `Back to ${showName}` : 'Back to the show',
  }),

  /** A title page's real parent is wherever the reader came from; Library is the default. */
  title: (mediaType: 'movie' | 'tv', tmdbId: number): PageShellBack => ({
    href: `/library/${mediaType}/${tmdbId}`,
    label: 'Back to Library',
  }),
} as const;

export type PageBackLink = typeof pageBackLink;
