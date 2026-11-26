import Link from 'next/link';
import { IconPencil } from '@tabler/icons-react';
import { Avatar } from '@/shared/ui/Avatar';
import { LIBRARY_ACCESS_COPY, VISIBILITY_COPY } from '@/modules/user/constants';
import { formatJoinedLabel } from '@/modules/user/lib/formatJoinedLabel';
import { ProfileFollowButton } from '@/modules/user/components/ProfileFollowButton';
import { ProfileVisibilityForm } from '@/modules/user/components/ProfileVisibilityForm';
import type { ProfileIdentityProps } from '@/modules/user/types/profileIdentity';

/**
 * The identity block. Deliberately not a card: typography, one portrait, and a
 * hairline do the work, so the ledger strip below it reads as the page's first
 * object instead of competing with a second panel.
 *
 * The two follower counts are anchors into the lists further down — they were
 * plain text before, which made the numbers a dead end.
 */
export const ProfileIdentity = ({
  profile,
  followState,
  isOwner,
  libraryAccess,
}: ProfileIdentityProps) => {
  const displayName = profile.name?.trim() || profile.username;

  return (
    <header className="space-y-5">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <Avatar
          name={displayName}
          image={profile.image}
          size="xl"
          className="size-20 text-2xl sm:size-24"
        />

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h1 className="truncate text-2xl leading-tight font-extrabold tracking-tight text-ink sm:text-3xl">
              {displayName}
            </h1>
            {isOwner && (
              <span className="rounded-pill border border-accent-line bg-accent-soft px-2 py-0.5 text-micro font-semibold text-accent-ink">
                You
              </span>
            )}
          </div>

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
            <span className="font-medium text-ink-secondary">@{profile.username}</span>
            <span aria-hidden className="text-ink-subtle">
              ·
            </span>
            <span className="text-xs">Joined {formatJoinedLabel(profile.createdAt)}</span>
            <span aria-hidden className="text-ink-subtle">
              ·
            </span>
            <span className="text-xs">{LIBRARY_ACCESS_COPY[libraryAccess]}</span>
          </p>

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-sm">
            <Link
              href="#followers"
              className="group inline-flex min-h-11 items-center gap-1.5 rounded-xs text-ink-muted transition-colors hover:text-ink"
            >
              <strong className="font-bold text-ink tabular-nums">{followState.followers}</strong>
              <span className="group-hover:underline">
                {followState.followers === 1 ? 'follower' : 'followers'}
              </span>
            </Link>
            <span aria-hidden className="text-ink-subtle">
              ·
            </span>
            <Link
              href="#following"
              className="group inline-flex min-h-11 items-center gap-1.5 rounded-xs text-ink-muted transition-colors hover:text-ink"
            >
              <strong className="font-bold text-ink tabular-nums">{followState.following}</strong>
              <span className="group-hover:underline">following</span>
            </Link>
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          {!isOwner && !followState.isSelf && (
            <ProfileFollowButton
              targetUserId={profile.id}
              username={profile.username}
              initialFollowing={followState.isFollowing}
            />
          )}
          {isOwner && (
            <Link
              href="/settings/profile"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-line px-4 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:bg-surface-soft hover:text-ink"
            >
              <IconPencil size={14} />
              Edit profile
            </Link>
          )}
        </div>
      </div>

      {isOwner && (
        <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <p className="text-sm font-semibold text-ink">
              {VISIBILITY_COPY[profile.libraryVisibility].short}
            </p>
            <p className="text-xs text-ink-muted">
              {VISIBILITY_COPY[profile.libraryVisibility].description}
            </p>
          </div>
          <ProfileVisibilityForm value={profile.libraryVisibility} variant="segmented" />
        </div>
      )}
    </header>
  );
};
