import 'server-only';

import { prisma } from '@/infra/db/prisma';
import { VISIBILITY_FROM_DB } from '@/features/user/lib/libraryVisibility';
import type { ProfileSummary } from '@/features/user/types/profileSummary';

/**
 * The signed-in account's own row, for the settings page. Visibility is returned
 * as the app value (not Prisma's enum) so the page and the form speak one
 * vocabulary and the mapping has exactly one home.
 */
export const getProfileSummary = async (userId: string): Promise<ProfileSummary | null> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      username: true,
      name: true,
      email: true,
      image: true,
      libraryVisibility: true,
      createdAt: true,
    },
  });

  if (!user) return null;

  return {
    username: user.username,
    name: user.name,
    email: user.email,
    image: user.image,
    libraryVisibility: VISIBILITY_FROM_DB[user.libraryVisibility],
    createdAt: user.createdAt,
  };
};
