import 'server-only';

import { prisma } from '@/infra/db/prisma';
import type { FollowListEntry, FollowListKind } from '@/features/user/types/followList';

const MAX_ENTRIES = 100;

/**
 * One direction of the graph, newest edge first.
 *
 * The two directions read the same rows from opposite columns — `followers`
 * looks at `followingId`, `following` at `followerId` — so the flag returned is
 * always "does the viewer follow the person on this row", never "is this row
 * the viewer's own edge".
 */
export const getFollowList = async (
  ownerId: string,
  kind: FollowListKind,
  viewerId: string | null,
): Promise<FollowListEntry[]> => {
  const edges = await prisma.follow.findMany({
    where: kind === 'followers' ? { followingId: ownerId } : { followerId: ownerId },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: MAX_ENTRIES,
    select: {
      createdAt: true,
      follower: { select: { id: true, username: true, name: true, image: true } },
      following: { select: { id: true, username: true, name: true, image: true } },
    },
  });

  // The person behind each row: the follower for "followers", the followed
  // account for "following". Rows without a handle have no profile to link to.
  const people = edges.map((edge) => ({
    followedAt: edge.createdAt,
    user: kind === 'followers' ? edge.follower : edge.following,
  }));

  const candidateIds = people.flatMap((person) => (person.user.username ? [person.user.id] : []));

  // One extra read for the viewer's own edges over exactly these people.
  const viewerEdges =
    viewerId && candidateIds.length > 0
      ? await prisma.follow.findMany({
          where: { followerId: viewerId, followingId: { in: candidateIds } },
          select: { followingId: true },
        })
      : [];
  const viewerFollows = new Set(viewerEdges.map((edge) => edge.followingId));

  return people.flatMap(({ user, followedAt }) =>
    user.username
      ? [{ ...user, username: user.username, isFollowed: viewerFollows.has(user.id), followedAt }]
      : [],
  );
};
