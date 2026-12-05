import Link from 'next/link';
import { IconChevronRight, IconUsers } from '@tabler/icons-react';
import { Avatar } from '@/shared/ui/Avatar';
import { ProfileFollowButton } from '@/features/user/components/ProfileFollowButton';
import { ProfileShareButton } from '@/features/user/components/ProfileShareButton';
import { AvatarStack } from '@/features/user/components/AvatarStack';
import { VISIBILITY_COPY } from '@/features/user/constants';
import type { ProfileRailProps } from '@/features/user/types/profileRail';

/**
 * The identity rail.
 *
 * Composition and every size come from the "Split rail" sheet: a centred
 * portrait, the name as the page's `h1`, the handle, then `Joined … · 2 months`;
 * a two-control action row; a 2×2 counted grid; a Community block with a face
 * stack on each row; an Access block. Nothing else.
 *
 * Three decisions worth knowing:
 *
 *   - **The rail owns the page `h1`.** The sheet has no title above the rail —
 *     the person's name in the rail *is* the page title. That is why the route
 *     takes `PageShell`'s `ownsHeading` and renders no title block.
 *   - **There is no settings control anywhere in the rail.** It used to end with a
 *     "Profile settings" row, which duplicated the header's profile button and
 *     the Edit profile action. Settings is reached from the header.
 *   - **The graph counts are links, not a drawer.** Each direction has its own
 *     route, so the row is an anchor. The sheet's "Both lists are public…" hint
 *     is deliberately absent: the rows already go somewhere and the claim needed
 *     a drawer to be true.
 */
export const ProfileRail = ({
  profile,
  stats,
  followState,
  isOwner,
  libraryAccess,
  graph,
  graphPreview,
  joinedLabel,
}: ProfileRailProps) => {
  const displayName = profile.name?.trim() || profile.username;
  const access = VISIBILITY_COPY[profile.libraryVisibility];

  return (
    <div className="glass-panel rounded-card px-[18px] py-5">
      <div className="text-center">
        <Avatar name={displayName} image={profile.image} hero px={72} className="mx-auto" />
        <h1 className="mt-3 font-display text-name text-ink">{displayName}</h1>
        <p className="mt-[3px] text-xs font-semibold text-ink-muted">@{profile.username}</p>
        <p className="mt-[3px] text-micro text-ink-subtle">Joined {joinedLabel}</p>
      </div>

      <div className="mt-4 flex gap-2">
        {isOwner ? (
          <Link
            href="/settings/profile"
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-control bg-accent px-4 text-xs font-bold text-on-accent shadow-glow transition-colors hover:bg-accent-bright"
          >
            Edit profile
          </Link>
        ) : (
          <div className="flex-1 [&>button]:w-full">
            <ProfileFollowButton
              targetUserId={profile.id}
              username={profile.username}
              initialFollowing={followState.isFollowing}
            />
          </div>
        )}
        <ProfileShareButton username={profile.username} displayName={displayName} />
      </div>

      {libraryAccess === 'granted' && (
        <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xs border border-line bg-line">
          {[
            { label: 'Films', value: stats.films, long: false },
            { label: 'Series', value: stats.series, long: false },
            { label: 'Episodes', value: stats.episodes, long: false },
            { label: 'Watched', value: stats.watched, long: true },
          ].map((cell) => (
            <div key={cell.label} className="bg-surface px-3 py-2.5">
              <dt className="text-stat-label font-bold text-ink-subtle uppercase">{cell.label}</dt>
              <dd
                className={`mt-0.5 font-extrabold text-ink tabular-nums ${
                  cell.long ? 'text-sm' : 'text-stat'
                }`}
              >
                {cell.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-4 border-t border-line pt-3.5">
        <p className="text-micro font-bold tracking-label text-ink-subtle uppercase">Community</p>
        <Link
          href={graph.followersHref}
          className="flex min-h-10 items-center gap-2.5 rounded-xs pr-2 text-micro text-ink-muted transition-colors hover:bg-surface-soft hover:text-ink"
        >
          <AvatarStack people={graphPreview.followers} />
          <span className="flex-1">
            <strong className="font-extrabold text-ink tabular-nums">{graph.followers}</strong>{' '}
            {graph.followers === 1 ? 'follower' : 'followers'}
          </span>
          <IconChevronRight size={13} className="shrink-0 text-ink-subtle" aria-hidden />
        </Link>
        <Link
          href={graph.followingHref}
          className="flex min-h-10 items-center gap-2.5 rounded-xs pr-2 text-micro text-ink-muted transition-colors hover:bg-surface-soft hover:text-ink"
        >
          <AvatarStack people={graphPreview.following} />
          <span className="flex-1">
            <strong className="font-extrabold text-ink tabular-nums">{graph.following}</strong>{' '}
            following
          </span>
          <IconChevronRight size={13} className="shrink-0 text-ink-subtle" aria-hidden />
        </Link>
      </div>

      <div className="mt-4 border-t border-line pt-3.5">
        <p className="text-micro font-bold tracking-label text-ink-subtle uppercase">Access</p>
        <div className="mt-1 flex items-start gap-2">
          <IconUsers size={14} className="mt-0.5 shrink-0 text-accent-ink" aria-hidden />
          <div className="min-w-0">
            <b className="block text-micro font-bold text-ink-secondary">{access.short}</b>
            <p className="mt-0.5 text-micro leading-[1.5] text-ink-muted">{access.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
