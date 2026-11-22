import { env } from '@/infra/env';
import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import Credentials from 'next-auth/providers/credentials';
import { compare } from 'bcryptjs';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from '@/infra/db/prisma';
import { ensureUsername } from '@/infra/auth/ensureUsername';
import type { AvailableProvider } from '@/infra/auth/types';
import { logError } from '@/infra/logging/logger';

export type { AuthProviderId, AvailableProvider } from '@/infra/auth/types';

export const hasGoogle = env.hasGoogle;

/**
 * The demo account is an ordinary user row with a password, so access is the
 * same credentials flow as every other account. `demoLoginEnabled` only decides
 * whether the login form offers it pre-filled — there is no separate provider,
 * no password-less path, and no second database.
 */
export const demoLogin = env.demoLoginEnabled
  ? { email: env.demoUserEmail, password: env.demoUserPassword }
  : null;

export const availableProviders: AvailableProvider[] = [
  ...(hasGoogle ? [{ id: 'google' as const, name: 'Google' }] : []),
  { id: 'credentials' as const, name: 'Email' },
];

const MIN_PASSWORD_LENGTH = 8;

export const isValidPassword = (value: unknown): value is string =>
  typeof value === 'string' && value.length >= MIN_PASSWORD_LENGTH;

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  trustHost: true,
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [
    ...(hasGoogle ? [Google] : []),
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (credentials) => {
        try {
          const email =
            typeof credentials?.email === 'string' ? credentials.email.trim().toLowerCase() : '';
          const password = typeof credentials?.password === 'string' ? credentials.password : '';
          if (!email.includes('@') || !isValidPassword(password)) return null;

          const user = await prisma.user.findUnique({ where: { email } });
          if (!user?.passwordHash) return null;

          const matches = await compare(password, user.passwordHash);
          if (!matches) return null;

          return { id: user.id, email: user.email, name: user.name };
        } catch (error) {
          logError({ event: 'auth.credentials.authorize', action: 'authorize', error });
          return null;
        }
      },
    }),
  ],
  events: {
    // OAuth users are created by the adapter, bypassing the register action.
    createUser: async ({ user }) => {
      if (!user.id) return;
      await ensureUsername(user.id).catch((error: unknown) =>
        logError({ event: 'auth.createUser.username', action: 'createUser', userId: user.id, error }),
      );
    },
  },
  callbacks: {
    jwt: ({ token, user }) => {
      if (user?.id) token.sub = user.id;
      return token;
    },
    session: ({ session, token }) => {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
