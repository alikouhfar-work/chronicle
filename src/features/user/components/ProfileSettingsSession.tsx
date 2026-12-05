import { IconDeviceDesktop, IconShieldLock } from '@tabler/icons-react';
import { SignOutButton } from '@/features/user/components/SignOutButton';
import { PROFILE_SETTINGS_COPY } from '@/features/user/constants';

/**
 * The session card: who is signed in here, and the one destructive control.
 *
 * Shape from the sheet: a 32px device tile, "This device" over "Signed in as …",
 * then the danger button, with a shield note underneath explaining that this line
 * is the only place the address appears.
 *
 * The row is a grid of `icon | copy` below `sm` and `icon | copy | button` above
 * it. That is the fix for the phone layout: as a wrapping flex, the copy took the
 * whole first line and the button was pushed to a second line that happened to be
 * 304px wide — a pill sized by leftover space rather than by intent. As a grid the
 * button is either absent from the row (mobile) or its own column (desktop), and
 * on mobile it sits full-width beneath, where it reads as the card's action.
 */
export const ProfileSettingsSession = ({ email }: { email: string }) => (
  <div>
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
);
