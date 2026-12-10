'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import type { LoginFormProps } from '@/features/auth/types/loginForm';
import {
  IconAlertCircle,
  IconArrowRight,
  IconEye,
  IconEyeOff,
  IconLock,
  IconMail,
  IconSparkles,
} from '@tabler/icons-react';
import type { AuthProviderId } from '@/infra/auth/types';
import { providerIcon } from '@/features/auth/lib/providerIcon';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { Input } from '@/shared/ui/Input';

export const LoginForm = ({ providers, callbackUrl, authError, demoLogin }: LoginFormProps) => {
  const router = useRouter();
  const [email, setEmail] = useState(demoLogin?.email ?? '');
  const [password, setPassword] = useState(demoLogin?.password ?? '');
  const [showPassword, setShowPassword] = useState(false);
  const [pendingProvider, setPendingProvider] = useState<AuthProviderId | null>(null);
  const [error, setError] = useState<string | null>(authError);

  const showCredentials = providers.some((p) => p.id === 'credentials');
  const oauthProviders = providers.filter((p) => p.id !== 'credentials');
  const busy = pendingProvider !== null;

  const handleOAuth = (id: AuthProviderId) => {
    setError(null);
    setPendingProvider(id);
    signIn(id, { redirectTo: callbackUrl });
  };

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPendingProvider('credentials');
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
        redirectTo: callbackUrl,
      });
      if (result?.error) {
        setError('Incorrect email or password. Please try again.');
        setPendingProvider(null);
        return;
      }
      router.push(result?.url ?? callbackUrl);
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
      setPendingProvider(null);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-control border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          <IconAlertCircle size={17} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {oauthProviders.map((provider) => {
        const Icon = providerIcon(provider.id);
        const pending = pendingProvider === provider.id;
        return (
          <Button
            key={provider.id}
            type="button"
            variant="outline"
            tone="neutral"
            size="md"
            fullWidth
            disabled={busy}
            loading={pending}
            onClick={() => handleOAuth(provider.id)}
            icon={<Icon size={16} />}
          >
            Continue with {provider.name}
          </Button>
        );
      })}

      {showCredentials && (
        <>
          {oauthProviders.length > 0 && (
            <div className="flex items-center gap-3 text-micro font-medium tracking-wide text-ink-subtle uppercase">
              <span className="h-px flex-1 bg-surface-soft" />
              or with email
              <span className="h-px flex-1 bg-surface-soft" />
            </div>
          )}
          <form onSubmit={handleEmail} className="space-y-3">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold text-ink-secondary"
              >
                Email
              </label>
              <Input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                variant="raised"
                size="md"
                prefix={<IconMail size={15} aria-hidden />}
              />
            </div>
            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-ink-secondary"
              >
                Password
              </label>
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                variant="raised"
                size="md"
                prefix={<IconLock size={15} aria-hidden />}
                suffix={
                  <IconButton
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    size="sm"
                    className="-mr-1"
                    icon={showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                  />
                }
              />
            </div>
            <Button
              type="submit"
              variant="solid"
              tone="accent"
              size="lg"
              fullWidth
              disabled={busy || email.trim().length === 0 || password.length === 0}
              loading={pendingProvider === 'credentials'}
              icon={<IconArrowRight size={16} />}
            >
              Sign in
            </Button>
          </form>
          <p className="text-center text-xs text-ink-muted">
            New to Chronicle?{' '}
            <Link
              href="/signup"
              className="font-semibold text-accent-ink underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </>
      )}

      {demoLogin && showCredentials && (
        <div className="rounded-control border border-accent-line bg-accent-soft px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-accent-tint">
            <IconSparkles size={14} className="shrink-0" />
            Demo account is pre-filled
          </p>
          <p className="mt-1 text-micro leading-relaxed text-ink-muted">
            Just press Sign in. The shared library is rebuilt from trending titles every Monday and
            Thursday.
          </p>
        </div>
      )}
    </div>
  );
};
