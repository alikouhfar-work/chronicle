
/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Everything below is what code OUTSIDE `src/features/dashboard/` may import; this file
 * is the only legal entry point, and calling code must never deep-import an internal
 * file. The list was derived from real call sites, so it is the exported capability
 * set rather than the whole module, and internals stay unexported on purpose. Add a
 * re-export here only when a genuine external consumer needs it.
 */
export { DashboardHeroSkeleton } from './components/DashboardHeroSkeleton';
export { TrendingMediaSectionSkeleton } from './components/trending/TrendingMediaSectionSkeleton';
export { UpcomingMediaSectionSkeleton } from './components/upcoming/UpcomingMediaSectionSkeleton';
export { DASHBOARD_HERO_COPY } from './constants';
