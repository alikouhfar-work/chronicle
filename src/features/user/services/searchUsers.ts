import 'server-only';

import { prisma } from '@/infra/db/prisma';
import type { SearchUser } from '@/shared/types/searchResultEntry';
import { logError } from '@/infra/logging/logger';

const MAX_USERS = 8;
const MIN_QUERY_LENGTH = 2;

/**
 * Profiles matching a handle prefix, with the viewer's follow state attached.
 * Lives in the user module because it reads the database; the search page
 * composes it with the TMDB queries.
 */
export const searchUsers = async (
  query: string,
  viewerId: string | null,
): Promise<SearchUser[]> => {
  const trimmed = query.trim().toLowerCase();
  if (trimmed.length < MIN_QUERY_LENGTH) return [];

  try {
    const users = await prisma.user.findMany({
      where: {
        username: { startsWith: trimmed, mode: 'insensitive' },
        ...(viewerId ? { id: { not: viewerId } } : {}),
      },
      select: { id: true, username: true, name: true, image: true },
      orderBy: { username: 'asc' },
      take: MAX_USERS,
    });

    if (users.length === 0) return [];

    const followed = viewerId
      ? await prisma.follow.findMany({
          where: { followerId: viewerId, followingId: { in: users.map((user) => user.id) } },
          select: { followingId: true },
        })
      : [];
    const followedIds = new Set(followed.map((row) => row.followingId));

    return users.flatMap((user) =>
      user.username ? [{ ...user, username: user.username, isFollowed: followedIds.has(user.id) }] : [],
    );
  } catch (error) {
    logError({ event: 'search.users', action: 'searchUsers', error });
    return [];
  }
};
