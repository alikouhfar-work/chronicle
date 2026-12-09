'use server';

import { requireUserId } from '@/infra/tmdb/forUser';
import { recordEpisodeRangeRewatch } from '@/features/rewatch/services/rewatchService';
import { toRewatchFailure } from '@/features/rewatch/lib/writeContract';
import type { AddRewatchActionResult } from '@/features/rewatch/types/rewatch';
import { revalidateMediaDetail } from '@/shared/lib/revalidate';

/**
 * The answer to "mark the earlier episodes too?": one watch for the clicked
 * episode plus one for every earlier episode of the season that the scope
 * selects (`watch` → the unwatched ones, `rewatch` → the watched ones).
 */
export const addEpisodeRangeRewatch = async (
  episodeId: string,
  scope: 'watch' | 'rewatch',
): Promise<AddRewatchActionResult> => {
  try {
    const userId = await requireUserId();
    const result = await recordEpisodeRangeRewatch({ userId, mediaId: episodeId, scope });

    revalidateMediaDetail('tv', result.tmdbId);

    return {
      success: true,
      rewatchCount: result.rewatchCount,
      logId: result.logId,
      rewatchedAt: result.rewatchedAt.toISOString(),
    };
  } catch (error) {
    return { success: false, error: toRewatchFailure(error).message };
  }
};
