'use server';

import { prisma } from '@/infra/db/prisma';
import { requireUserId } from '@/infra/tmdb/forUser';
import { logError } from '@/infra/logging/logger';
import { parseUserSearchQuery } from '@/features/user/lib/parseUserSearchQuery';
import { consumeSearchLimit } from '@/features/user/lib/searchRateLimit';
import type { SearchUsersResult } from '@/features/user/types/searchUsers';

const MAX_RESULTS = 8;

/**
 * The mention composer's typeahead, as a Server Action rather than a route.
 *
 * It reads private account data for one signed-in viewer, so it belongs on the
 * same authenticated boundary the other user actions use; the rate limit and the
 * query parser are shared with the old route verbatim. Failures collapse to one
 * sentence because the popover simply shows nothing — the composer should never
 * surface a search error mid-review.
 */
export const searchUsers = async (rawQuery: string): Promise<SearchUsersResult> => {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return { ok: false, error: 'Authentication required.' };
  }

  const query = parseUserSearchQuery(rawQuery);
  if (!query.ok) return { ok: false, error: query.error };

  if (consumeSearchLimit(userId) !== null) {
    return { ok: false, error: 'Too many user searches. Try again shortly.' };
  }

  try {
    const users = await prisma.user.findMany({
      where: { username: { startsWith: query.value, mode: 'insensitive' } },
      select: { id: true, username: true, name: true, image: true },
      orderBy: { username: 'asc' },
      take: MAX_RESULTS,
    });

    // A mention needs a handle: rows without one have no address to insert.
    const rows = users.filter(
      (user): user is typeof user & { username: string } => user.username !== null,
    );

    // The popover marks people the viewer already follows. One extra query over
    // the same rows, not a per-suggestion lookup.
    const followed = await prisma.follow.findMany({
      where: { followerId: userId, followingId: { in: rows.map((user) => user.id) } },
      select: { followingId: true },
    });
    const followedIds = new Set(followed.map((row) => row.followingId));

    return {
      ok: true,
      users: rows.map((user) => ({ ...user, isFollowed: followedIds.has(user.id) })),
    };
  } catch (error) {
    logError({ event: 'user.search', route: 'searchUsers', error });
    return { ok: false, error: 'Could not search users.' };
  }
};
