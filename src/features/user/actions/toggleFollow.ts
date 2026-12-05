'use server';

import { prisma } from '@/infra/db/prisma';
import { requireUserId } from '@/infra/tmdb/forUser';
import { getFollowCounts } from '@/features/user/services/getFollowState';
import type { ToggleFollowResult } from '@/features/user/types/follow';
import { logError } from '@/infra/logging/logger';
import { parseDbId } from '@/shared/lib/validate';

/**
 * Follow or unfollow one profile. The current state decides the operation, so
 * two clicks can never leave two edges: the unique `(follower, following)` pair
 * makes a double-follow a no-op and a double-unfollow a zero-row delete.
 */
export const toggleFollow = async (targetUserId: string): Promise<ToggleFollowResult> => {
  let viewerId: string;
  try {
    viewerId = await requireUserId();
  } catch {
    return { success: false, error: 'You must be signed in to follow someone.' };
  }

  let followingId: string;
  try {
    followingId = parseDbId(targetUserId, 'targetUserId');
  } catch {
    return { success: false, error: 'Missing profile id.' };
  }

  // A self-follow is meaningless arithmetic; the DB CHECK would reject it, but
  // failing here keeps the UI from ever needing to explain a constraint.
  if (viewerId === followingId) {
    return { success: false, error: 'You cannot follow yourself.' };
  }

  try {
    const target = await prisma.user.findUnique({
      where: { id: followingId },
      select: { id: true, username: true },
    });

    // A profile without a handle has no public page, so there is nothing to follow.
    if (!target?.username) {
      return { success: false, error: 'That profile is not available.' };
    }

    const existing = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId: viewerId, followingId } },
      select: { id: true },
    });

    if (existing) {
      await prisma.follow.delete({ where: { id: existing.id } });
    } else {
      await prisma.follow.create({ data: { followerId: viewerId, followingId } });
    }

    const counts = await getFollowCounts(followingId);
    return { success: true, following: !existing, followers: counts.followers };
  } catch (error) {
    logError({ event: 'user.follow', action: 'toggleFollow', error });
    return { success: false, error: 'Could not update the follow. Please try again.' };
  }
};
