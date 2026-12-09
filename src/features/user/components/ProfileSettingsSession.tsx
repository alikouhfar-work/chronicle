import { IconDeviceDesktop, IconShieldLock } from '@tabler/icons-react';
import { SignOutButton } from '@/features/user/components/SignOutButton';
import { PROFILE_SETTINGS_COPY } from '@/features/user/constants';
import type { ProfileSettingsSessionProps } from '@/features/user/types/profileSettings';
import { StatusBadge } from '@/shared/ui/StatusBadge';

/**
 * The session card: how this account signs in, what is signed in here, and the one
 * destructive control.
 *
 * The provider row is the fix for a real ambiguity: an account created with Google
 * has no password, so a page that only says "signed in as …" leaves the user
 * guessing why there is no password field. Providers are read from the adapter's
 * `Account` rows and rendered as status labels — never inferred from the session
 * JWT, which does not carry them.
 *
 * The device row is a grid of `icon | copy` below `sm` and `icon | copy | button`
 * above it. As a wrapping flex, the copy took the whole first line and the button
 * was pushed to a second line that happened to be 304px wide — a pill sized by
 * leftover space rather than by intent.
 */
export const ProfileSettingsSession = ({
  email,
  providers,
  hasPassword,
}: ProfileSettingsSessionProps) => {
  const oauth = providers.filter((provider) => provider.id !== 'credentials');
  const hasOauth = oauth.length > 0;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-bold text-ink">{PROFILE_SETTINGS_COPY.signIn.label}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {oauth.map((provider) => (
            <StatusBadge key={provider.id} tone="accent">
              {provider.label}
            </StatusBadge>
          ))}
          {hasPassword ? (
            <StatusBadge tone="neutral">{PROFILE_SETTINGS_COPY.signIn.password}</StatusBadge>
          ) : null}
          {!hasOauth && !hasPassword ? (
            <StatusBadge tone="warning">No sign-in method</StatusBadge>
          ) : null}
        </div>
        <p className="mt-2 text-micro leading-[1.6] text-ink-subtle">
          {hasOauth
            ? hasPassword
              ? PROFILE_SETTINGS_COPY.signIn.oauthAndPassword
              : PROFILE_SETTINGS_COPY.signIn.oauthOnly
            : PROFILE_SETTINGS_COPY.signIn.passwordOnly}
        </p>
      </div>

      <div className="border-t border-line pt-4">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-[11px] sm:grid-cols-[auto_minmax(0,1fr)_auto]">
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-xs border border-line bg-surface-soft text-accent-ink"
          >
            <IconDeviceDesktop size={15} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-ink">This device</p>
            <p className="mt-0.5 truncate text-micro text-ink-muted">Signed in as {email}</p>
          </div>
          <div className="col-span-2 mt-1 sm:col-span-1 sm:mt-0 sm:block">
            <SignOutButton />
          </div>
        </div>

        <p className="mt-3 flex items-start gap-[7px] text-micro leading-[1.6] text-ink-subtle">
          <IconShieldLock size={12} className="mt-px shrink-0 text-ink-muted" aria-hidden />
          {PROFILE_SETTINGS_COPY.emailNote}
        </p>
      </div>
    </div>
  );
};
