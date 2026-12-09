import type { ShowLifecycle } from '@/features/show/types/showLifecycle';
import type { StatusTone } from '@/shared/types/statusBadge';

export const showLifecycleConfig: Record<
  ShowLifecycle,
  { title: string; tone: StatusTone }
> = {
  continuing: {
    title: 'Continuing',
    tone: 'accent',
  },
  ended: {
    title: 'Ended',
    tone: 'neutral',
  },
};

/**
 * Maps the raw TMDB show status (synced onto the tracked show) to a small
 * lifecycle vocabulary. Tracking status (Completed, Watching, …) describes
 * the user's progress; this describes the show itself, so the two badges
 * never compete. Returns null for pre-air lifecycles (Planned, Pilot) and
 * anything unrecognized — callers fall back to the raw status text.
 */
export const getShowLifecycle = (
  status: string | null | undefined,
  inProduction: boolean,
): ShowLifecycle | null => {
  const normalized = (status ?? '').toLowerCase();
  if (normalized.includes('ended') || normalized.includes('cancel')) return 'ended';
  if (
    normalized.includes('returning') ||
    normalized.includes('in production') ||
    inProduction
  )
    return 'continuing';
  return null;
};
