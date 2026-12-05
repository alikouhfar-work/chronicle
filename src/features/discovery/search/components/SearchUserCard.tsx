import Link from 'next/link';
import { IconUserCheck } from '@tabler/icons-react';
import { Avatar } from '@/shared/ui/Avatar';
import type { SearchUserCardProps } from '@/features/discovery/search/types/searchUserCard';

/** A profile result. Following state is a badge, not an action: the profile owns the action. */
export const SearchUserCard = ({ user }: SearchUserCardProps) => (
  <li className="group glass-card glass-card-interactive overflow-hidden rounded-card border border-line">
    <Link
      href={`/user/${user.username}`}
      className="flex items-center gap-3 p-3"
      aria-label={`View @${user.username}`}
    >
      <Avatar name={user.name || user.username} image={user.image} size="lg" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold text-ink transition-colors group-hover:text-accent-ink">
          {user.name?.trim() || user.username}
        </p>
        <p className="truncate text-micro text-ink-muted">@{user.username}</p>
      </div>
      {user.isFollowed && (
        <span className="flex shrink-0 items-center gap-1 rounded-pill border border-accent-ink bg-accent-bright/20 px-2 py-0.5 text-micro font-semibold text-accent-tint">
          <IconUserCheck size={10} />
          Following
        </span>
      )}
    </Link>
  </li>
);
