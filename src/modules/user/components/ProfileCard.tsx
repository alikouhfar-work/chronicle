import Link from 'next/link';
import { IconUser } from '@tabler/icons-react';
import { ProfileFollowButton } from '@/modules/user/components/ProfileFollowButton';
import { ProfileVisibilityForm } from '@/modules/user/components/ProfileVisibilityForm';
import type { ProfileCardProps } from '@/modules/user/types/profileCard';
import { createMonogram } from '@/shared/lib/createMonogram';

const VISIBILITY_LABEL: Record<ProfileCardProps['libraryAccess'], string> = {
  granted: 'Library shared',
  'followers-only': 'Followers only',
  private: 'Private library',
};

/** The identity block: avatar, handle, follow control, and the access it grants. */
export const ProfileCard = ({ profile, followState, isOwner, libraryAccess }: ProfileCardProps) => {
  const displayName = profile.name?.trim() || profile.username;
  const monogram = createMonogram(displayName);

  return (
    <section className="glass-panel space-y-5 rounded-card border border-line p-6 sm:p-7">
      <div className="flex flex-wrap items-start gap-4">
        {profile.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.image}
            alt=""
            referrerPolicy="no-referrer"
            className="size-16 shrink-0 rounded-card border border-line object-cover"
          />
        ) : (
          <div
            aria-hidden
            className="flex size-16 shrink-0 items-center justify-center rounded-card border border-accent-line bg-accent-bright/15 text-xl font-bold text-accent-ink"
          >
            {monogram || <IconUser size={22} />}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold tracking-tight text-ink">{displayName}</h1>
          <p className="truncate text-sm text-ink-muted">@{profile.username}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-subtle">
            <span>
              <strong className="font-bold text-ink-secondary">{followState.followers}</strong>{' '}
              followers
            </span>
            <span aria-hidden>·</span>
            <span>
              <strong className="font-bold text-ink-secondary">{followState.following}</strong>{' '}
              following
            </span>
            <span aria-hidden>·</span>
            <span>{VISIBILITY_LABEL[libraryAccess]}</span>
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          {!isOwner && !followState.isSelf && (
            <ProfileFollowButton
              targetUserId={profile.id}
              username={profile.username}
              initialFollowing={followState.isFollowing}
              initialFollowers={followState.followers}
            />
          )}
          {isOwner && (
            <Link
              href="/settings/profile"
              className="apple-pill-btn border border-line bg-surface-soft px-4 py-2 text-xs font-semibold text-ink-secondary hover:bg-surface-soft-hover"
            >
              Edit profile
            </Link>
          )}
        </div>
      </div>

      {isOwner && (
        <div className="border-t border-line pt-4">
          <ProfileVisibilityForm value={profile.libraryVisibility} />
        </div>
      )}
    </section>
  );
};
