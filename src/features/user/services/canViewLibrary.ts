import 'server-only';

import { prisma } from '@/infra/db/prisma';
import type { LibraryVisibility } from '../../../../generated/prisma/enums';

/**
 * Can `viewerId` read `ownerId`'s library? The owner always can; anyone else
 * needs a public library, or a followers-only one plus an actual follow edge.
 * Every library read on a profile goes through this — it is the only gate.
 */
export const canViewLibrary = async (
  ownerId: string,
  visibility: LibraryVisibility,
  viewerId: string | null,
): Promise<boolean> => {
  if (viewerId === ownerId) return true;
  if (visibility === 'PUBLIC') return true;
  if (visibility === 'PRIVATE' || !viewerId) return false;

  const edge = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: viewerId, followingId: ownerId } },
    select: { id: true },
  });

  return Boolean(edge);
};
