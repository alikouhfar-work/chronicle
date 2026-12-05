import 'server-only';

import { prisma } from '@/infra/db/prisma';
import type { FollowCounts, FollowState } from '@/features/user/types/follow';

/**
 * Follow state for one profile as seen by `viewerId`. Two counts in one query
 * each, plus the edge itself — no aggregation over the caller's whole graph.
 */
export const getFollowState = async (
  profileUserId: string,
  viewerId: string | null,
): Promise<FollowState> => {
  const [followers, following, edge] = await Promise.all([
    prisma.follow.count({ where: { followingId: profileUserId } }),
    prisma.follow.count({ where: { followerId: profileUserId } }),
    viewerId && viewerId !== profileUserId
      ? prisma.follow.findUnique({
          where: {
            followerId_followingId: { followerId: viewerId, followingId: profileUserId },
          },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);

  return {
    followers,
    following,
    isFollowing: Boolean(edge),
    isSelf: viewerId === profileUserId,
  };
};

export const getFollowCounts = async (userId: string): Promise<FollowCounts> => {
  const [followers, following] = await Promise.all([
    prisma.follow.count({ where: { followingId: userId } }),
    prisma.follow.count({ where: { followerId: userId } }),
  ]);

  return { followers, following };
};
