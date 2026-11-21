'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { IconUserMinus, IconUserPlus } from '@tabler/icons-react';
import { toggleFollow } from '@/modules/user/actions/toggleFollow';
import type { ProfileFollowButtonProps } from '@/modules/user/types/profileFollowButton';
import { toastError } from '@/shared/lib/toast';

/**
 * One follow control. The button reflects the result the server returned rather
 * than the click that was made, so a double tap or a failed request can never
 * leave the label disagreeing with the edge that exists.
 */
export const ProfileFollowButton = ({
  targetUserId,
  username,
  initialFollowing,
  initialFollowers,
}: ProfileFollowButtonProps) => {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [followers, setFollowers] = useState(initialFollowers);
  const [pending, startTransition] = useTransition();

  const toggle = () => {
    startTransition(async () => {
      const result = await toggleFollow(targetUserId);

      if (!result.success || result.following === undefined) {
        toastError(result.error, `Couldn’t update your follow of @${username}.`);
        return;
      }

      setFollowing(result.following);
      if (typeof result.followers === 'number') setFollowers(result.followers);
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
      className={`apple-pill-btn cursor-pointer px-4 py-2 text-xs font-bold disabled:cursor-wait disabled:opacity-60 ${
        following
          ? 'border border-line bg-surface-soft text-ink-secondary hover:border-danger/30 hover:bg-danger-soft hover:text-danger'
          : 'bg-accent text-on-accent shadow-card shadow-accent/25 hover:bg-accent-bright'
      }`}
    >
      {following ? <IconUserMinus size={14} /> : <IconUserPlus size={14} />}
      {following ? 'Following' : 'Follow'}
      <span className="text-micro font-semibold opacity-70">{followers}</span>
    </button>
  );
};
