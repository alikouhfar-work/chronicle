import 'server-only';

import { prisma } from '@/infra/db/prisma';

/**
 * The handles a viewer follows, restricted to the ones actually present in a
 * page of comments. Filtering upstream keeps this to one small query instead of
 * loading the viewer's whole follow list into the render.
 */
export const getFollowedHandles = async (
  viewerId: string | null,
  handles: readonly string[],
): Promise<Set<string>> => {
  if (!viewerId) return new Set<string>();

  const normalized = [...new Set(handles.map((handle) => handle.toLowerCase()))].filter(Boolean);
  if (normalized.length === 0) return new Set<string>();

  const rows = await prisma.follow.findMany({
    where: {
      followerId: viewerId,
      following: { username: { in: normalized } },
    },
    select: { following: { select: { username: true } } },
  });

  return new Set(
    rows.flatMap((row) => (row.following.username ? [row.following.username] : [])),
  );
};
