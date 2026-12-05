import 'server-only';

import { getTrackedShow } from '@/features/show/services/getTrackedShow';
import { shouldSyncShow } from '@/features/show/utils/shouldSyncShow';
import { syncShow } from '@/features/show/actions/syncShow';
import type { TrackedShow } from '@/features/show';

/**
 * Reads a tracked show, refreshing it from TMDB first when the cached copy is
 * stale. Sync failures fall back to the cached row so pages still render.
 */
export const getSyncedTrackedShow = async (id: string): Promise<TrackedShow | null> => {
  const show = await getTrackedShow(id);
  if (!show) return null;

  if (!shouldSyncShow(show)) return show;

  try {
    await syncShow(id);
  } catch {
    // Best-effort sync: fall back to the cached show on failure.
    return show;
  }

  return (await getTrackedShow(id)) ?? show;
};
