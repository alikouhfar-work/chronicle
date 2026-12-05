import type { AuthProviderId } from '@/infra/auth/types';

/** Credentials the form arrives pre-filled with, when the demo is enabled. */
export type LoginFormDemo = {
  email: string;
  password: string;
};

export type LoginFormProps = {
  providers: { id: AuthProviderId; name: string }[];
  callbackUrl: string;
  authError: string | null;
  demoLogin: LoginFormDemo | null;
};
