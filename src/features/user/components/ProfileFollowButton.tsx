'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { IconUserCheck, IconUserMinus, IconUserPlus } from '@tabler/icons-react';
import { toggleFollow } from '@/features/user/actions/toggleFollow';
import type { ProfileFollowButtonProps } from '@/features/user/types/profileFollowButton';
import { toastError } from '@/shared/lib/toast';

/**
 * One follow control. The button reflects the result the server returned rather
 * than the click that was made, so a double tap or a failed request can never
 * leave the label disagreeing with the edge that exists.
 *
 * The follower count deliberately does not live in here: the identity line above
 * renders it, and the `router.refresh()` that follows a successful toggle
 * re-renders that number from the server. Two copies of one count drift.
 */
export const ProfileFollowButton = ({
  targetUserId,
  username,
  initialFollowing,
}: ProfileFollowButtonProps) => {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, startTransition] = useTransition();

  const toggle = () => {
    startTransition(async () => {
      const result = await toggleFollow(targetUserId);

      if (!result.success || result.following === undefined) {
        toastError(result.error, `Couldn’t update your follow of @${username}.`);
        return;
      }

      setFollowing(result.following);
      // A followers-only library unlocks on this same page, so the server
      // branch has to re-render: the button's own state is not the access gate.
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-busy={pending}
      aria-pressed={following}
      className={`inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-control px-4 text-xs font-bold transition-colors disabled:cursor-wait disabled:opacity-60 lg:h-10 ${
        following
          ? 'border border-line-control bg-transparent text-ink-secondary hover:border-danger/40 hover:bg-danger-soft hover:text-danger'
          : 'bg-accent text-on-accent shadow-glow hover:bg-accent-bright'
      }`}
    >
      {following ? (
        <IconUserCheck size={14} aria-hidden />
      ) : (
        <IconUserPlus size={14} aria-hidden />
      )}
      {following ? 'Following' : 'Follow'}
      {following && (
        <span className="hidden items-center gap-1 border-l border-line pl-2 text-micro font-medium opacity-70 sm:inline-flex">
          <IconUserMinus size={10} aria-hidden />
          Unfollow
        </span>
      )}
    </button>
  );
};
