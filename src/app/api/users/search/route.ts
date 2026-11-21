import { NextResponse } from 'next/server';
import { prisma } from '@/infra/db/prisma';
import { requireUserId } from '@/infra/tmdb/forUser';
import { logError } from '@/infra/logging/logger';
import { parseUserSearchQuery } from '@/modules/user/lib/parseUserSearchQuery';
import { consumeSearchLimit } from '@/modules/user/lib/searchRateLimit';

const MAX_RESULTS = 8;

export const GET = async (request: Request) => {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const query = parseUserSearchQuery(new URL(request.url).searchParams.get('q'));
  if (!query.ok) {
    return NextResponse.json({ error: query.error }, { status: 400 });
  }
  const q = query.value;

  const retryAfter = consumeSearchLimit(userId);
  if (retryAfter !== null) {
    return NextResponse.json(
      { error: 'Too many user searches. Try again shortly.' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  try {
    const users = await prisma.user.findMany({
      where: { username: { startsWith: q, mode: 'insensitive' } },
      select: { id: true, username: true, name: true, image: true },
      orderBy: { username: 'asc' },
      take: MAX_RESULTS,
    });

    // The popover marks people the viewer already follows. One extra query over
    // the same rows, not a per-suggestion lookup.
    const followed = await prisma.follow.findMany({
      where: { followerId: userId, followingId: { in: users.map((user) => user.id) } },
      select: { followingId: true },
    });
    const followedIds = new Set(followed.map((row) => row.followingId));

    return NextResponse.json({
      users: users.map((user) => ({ ...user, isFollowed: followedIds.has(user.id) })),
    });
  } catch (error) {
    logError({ event: 'user.search', route: '/api/users/search', error });
    return NextResponse.json({ error: 'Could not search users.' }, { status: 500 });
  }
};
