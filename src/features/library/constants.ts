import { ShowTrackingStatus } from '../../../generated/prisma/enums';
import { STATUS_TONE_DOTS } from '@/shared/constants/statusBadge';

/**
 * One dot per tracking state, so the status switch and the library filter tabs
 * report the same state in the same colour. Keyed by the Prisma value, drawn from
 * the status palette.
 */
export const TRACKING_STATUS_DOT: Record<string, string> = {
  WATCHING: STATUS_TONE_DOTS.accent,
  PLAN_TO_WATCH: 'bg-ink-muted',
  COMPLETED: STATUS_TONE_DOTS.info,
  DROPPED: STATUS_TONE_DOTS.danger,
};

/**
 * Watching and Completed are derived for a show: they follow the episodes that
 * were actually watched, so choosing them by hand would be a status the app cannot
 * keep true. They stay visible in the control so the set reads as one list.
 */
export const DERIVED_SHOW_STATUSES: readonly ShowTrackingStatus[] = [
  ShowTrackingStatus.WATCHING,
  ShowTrackingStatus.COMPLETED,
];

/** Page header copy. Owned here so the route and its shell cannot disagree. */
export const LIBRARY_PAGE_COPY = {
  eyebrow: 'Your Library',
  title: 'Cinema & Series Collection',
  description:
    'Organize, filter, and review all your tracked television series and feature films.',
} as const;

/**
 * The shelf's ordering, in the order the menu shows it.
 *
 * A runtime list, not `<option>`s: the sort control is the shared `Dropdown`, so
 * these are its rows. The ids are what the URL carries in `?sort=`.
 */
export const LIBRARY_SORT_OPTIONS = [
  { id: 'recent', label: 'Recently Added' },
  { id: 'title', label: 'Title A-Z' },
  { id: 'year', label: 'Release Year' },
] as const;
