import 'server-only';

import { prisma } from '@/infra/db/prisma';
import type { ProfileSignInProvider } from '@/features/user/types/profileSettings';

/** Providers Auth.js may have created. Anything else renders its raw id. */
const PROVIDER_LABELS: Record<string, string> = {
  google: 'Google',
  github: 'GitHub',
  apple: 'Apple',
  facebook: 'Facebook',
};

/**
 * How this account signs in.
 *
 * OAuth is visible state, not an implementation detail: an account created with
 * Google has no password, so "change your password" advice is wrong for it and the
 * settings page should say so. Read from the adapter's `Account` rows plus the
 * presence of `passwordHash` — never inferred from the session, which is a JWT.
 */
export const getProfileSignIn = async (
  userId: string,
): Promise<{ providers: ProfileSignInProvider[]; hasPassword: boolean }> => {
  const [accounts, user] = await Promise.all([
    prisma.account.findMany({ where: { userId }, select: { provider: true } }),
    prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } }),
  ]);

  const providers = [...new Set(accounts.map((account) => account.provider))].map((id) => ({
    id,
    label: PROVIDER_LABELS[id] ?? id,
  }));

  return { providers, hasPassword: Boolean(user?.passwordHash) };
};
