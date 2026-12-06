'use client';

import { useState } from 'react';
import { FollowDrawer } from '@/features/user/components/FollowDrawer';
import { ProfileRail } from '@/features/user/components/ProfileRail';
import type { ProfileRailProps } from '@/features/user/types/profileRail';
import type { FollowDrawerTab } from '@/shared/types/drawer';

type ProfileRailWithDrawerProps = ProfileRailProps & {
  handle: string;
  /** Needed to tell "you follow" from "follows you" — see FollowDrawerProps. */
  viewerHandle: string | null;
};

/**
 * The identity rail, with its follow-graph drawer.
 *
 * The rail is a Server Component's child and cannot hold "which list is open", so
 * this boundary exists to own that one piece of state. Kept as narrow as possible on
 * purpose: making the profile page a Client Component instead would ship the profile
 * reads into the browser to answer a question about an open panel.
 *
 * `open` is the tab or null, so "closed" and "which list" cannot disagree, and the
 * drawer is mounted only while open — closing discards the fetched rows.
 */
export const ProfileRailWithDrawer = ({ handle, viewerHandle, ...rail }: ProfileRailWithDrawerProps) => {
  const [open, setOpen] = useState<FollowDrawerTab | null>(null);

  const counts = {
    followers: rail.graph.followers,
    following: rail.graph.following,
  };

  return (
    <>
      <ProfileRail {...rail} onOpenGraph={setOpen} />
      {/* Mounted always: `Drawer` animates both directions, which needs an element
          that stays in the document. */}
      {true && (
        <FollowDrawer
          handle={handle}
          viewerHandle={viewerHandle}
          displayName={rail.profile.name}
          avatarUrl={rail.profile.image}
          open={open !== null}
          tab={open ?? 'followers'}
          onTabChange={setOpen}
          onClose={() => setOpen(null)}
          counts={counts}
        />
      )}
    </>
  );
};
