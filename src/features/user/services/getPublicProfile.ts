import 'server-only';

import { prisma } from '@/infra/db/prisma';
import type { PublicProfile } from '@/features/user/types/publicProfile';

const PUBLIC_PROFILE_SELECT = {
  id: true,
  username: true,
  name: true,
  image: true,
  libraryVisibility: true,
  createdAt: true,
} as const;

/** A profile by handle. Handles are the only public address, never ids or emails. */
export const getPublicProfile = async (username: string): Promise<PublicProfile | null> => {
  const normalized = username.trim().toLowerCase();
  if (!normalized) return null;

  const user = await prisma.user.findUnique({
    where: { username: normalized },
    select: PUBLIC_PROFILE_SELECT,
  });

  if (!user?.username) return null;
  return { ...user, username: user.username };
};

export const getPublicProfileById = async (userId: string): Promise<PublicProfile | null> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: PUBLIC_PROFILE_SELECT,
  });

  if (!user?.username) return null;
  return { ...user, username: user.username };
};
