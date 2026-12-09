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

/** Page header copy. Owned here so the route and its shell cannot disagree. */
export const LIBRARY_PAGE_COPY = {
  eyebrow: 'Your Library',
  title: 'Cinema & Series Collection',
  description:
    'Organize, filter, and review all your tracked television series and feature films.',
} as const;
