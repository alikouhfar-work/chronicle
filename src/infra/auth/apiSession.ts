import 'server-only';

import { compare } from 'bcryptjs';
import { prisma } from '@/infra/db/prisma';
import { signMobileJwt } from '@/infra/auth/mobileJwt';
import type { ApiSession } from '@/infra/http/types';

const toSession = async (user: {
  id: string;
  email: string;
  name: string | null;
}): Promise<ApiSession> => ({
  token: await signMobileJwt(user.id, user.email),
  user: { id: user.id, email: user.email, name: user.name },
});

/**
 * The API's credential check. The same rules as the NextAuth provider — one
 * account model, and no privileged path for the demo user.
 */
export const verifyCredentials = async (
  email: string,
  password: string,
): Promise<ApiSession | null> => {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes('@') || password.length < 8) return null;
  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user?.passwordHash) return null;
  if (!(await compare(password, user.passwordHash))) return null;
  return toSession(user);
};
