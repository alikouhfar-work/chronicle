import type { ProfileActivityKind } from '@/features/user/types/profileActivity';

/**
 * Copy for the activity spine, one entry per kind.
 *
 * The verb is the point: "Finished the series" and "Watched 39 episodes" are
 * different claims about a library, and a single generic "updated" row would
 * blur them into one. Kept here rather than in the component so the wording is
 * reviewable next to the service that decides which kind fires.
 */
export const PROFILE_ACTIVITY_COPY: Record<
  ProfileActivityKind,
  { verb: string; tone: 'accent' | 'success' }
> = {
  episodes: { verb: 'Watched episodes', tone: 'accent' },
  film: { verb: 'Finished the film', tone: 'success' },
  series: { verb: 'Finished the series', tone: 'success' },
};

/** The spine's heading, its empty state, and its link out. */
export const PROFILE_ACTIVITY_HEAD = {
  title: 'Recent activity',
  /** The sheet's section-head link. */
  link: 'All activity',
  emptyTitle: 'No activity recorded yet',
  emptyDescription:
    'Watches and completions appear here once they are logged. Chronicle only reports what the library actually stores.',
} as const;

/** Rows the spine shows before it stops being a summary. */
export const PROFILE_ACTIVITY_LIMIT = 6;
