import 'server-only';

import { prisma } from '@/infra/db/prisma';
import { GRAPH_PREVIEW_LIMIT } from '@/features/user/constants';
import type { ProfileGraphPreview } from '@/features/user/types/profileGraphPreview';

const PERSON = {
  select: { id: true, name: true, username: true, image: true },
} as const;

/**
 * The capped preview of both directions of one account's follow graph.
 *
 * Two queries, four rows each, ordered newest edge first. The rail shows faces to
 * make the counts legible; it never derives the count from this list (see the
 * type's note), and an empty graph simply renders no stack.
 */
export const getProfileGraphPreview = async (userId: string): Promise<ProfileGraphPreview> => {
  const [followers, following] = await Promise.all([
    prisma.follow.findMany({
      where: { followingId: userId },
      orderBy: { createdAt: 'desc' },
      take: GRAPH_PREVIEW_LIMIT,
      select: { follower: PERSON },
    }),
    prisma.follow.findMany({
      where: { followerId: userId },
      orderBy: { createdAt: 'desc' },
      take: GRAPH_PREVIEW_LIMIT,
      select: { following: PERSON },
    }),
  ]);

  return {
    followers: followers.map((row) => row.follower),
    following: following.map((row) => row.following),
  };
};
