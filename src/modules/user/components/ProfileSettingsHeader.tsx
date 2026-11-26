import Link from 'next/link';
import { IconArrowUpRight, IconUser } from '@tabler/icons-react';
import { Avatar } from '@/shared/ui/Avatar';
import { VISIBILITY_COPY } from '@/modules/user/constants';
import type { ProfileSettingsHeaderProps } from '@/modules/user/types/profileSettings';

/**
 * Who the settings belong to. The identity is stated once, at the top, and the
 * page's sections below all refer to it — the shipped version repeated the
 * avatar, the name and the email in a panel that competed with the heading.
 */
export const ProfileSettingsHeader = ({
  displayName,
  email,
  username,
  image,
  visibility,
}: ProfileSettingsHeaderProps) => (
  <header className="flex flex-col gap-4 sm:flex-row sm:items-center">
    <Avatar name={displayName} image={image} size="lg" className="size-16 text-lg" />

    <div className="min-w-0 flex-1 space-y-1">
      <h1 className="truncate text-2xl font-extrabold tracking-tight text-ink">{displayName}</h1>
      <p className="truncate text-sm text-ink-muted">
        {username ? (
          <span className="font-medium text-ink-secondary">@{username}</span>
        ) : (
          <span className="flex items-center gap-1.5">
            <IconUser size={13} aria-hidden />
            No public handle yet
          </span>
        )}
        <span aria-hidden className="px-1.5 text-ink-subtle">
          ·
        </span>
        <span>{VISIBILITY_COPY[visibility].short}</span>
      </p>
      <p className="truncate text-xs text-ink-subtle">{email}</p>
    </div>

    {username && (
      <Link
        href={`/user/${username}`}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 self-start rounded-control border border-line px-4 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:bg-surface-soft hover:text-ink sm:self-auto"
      >
        View public profile
        <IconArrowUpRight size={13} aria-hidden />
      </Link>
    )}
  </header>
);
