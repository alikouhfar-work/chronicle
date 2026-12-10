'use client';

import { useState } from 'react';
import { FollowDrawer } from '@/features/user/components/FollowDrawer';
import { ProfileSettingsGraph } from '@/features/user/components/ProfileSettingsGraph';
import type { ProfileSettingsGraphPanelProps } from '@/features/user/types/profileSettingsGraphPanel';
import type { FollowDrawerTab } from '@/shared/types/drawer';

/**
 * The settings graph card, with its drawer.
 *
 * A thin client boundary on purpose: the settings route is a Server Component and
 * cannot hold "which list is open", and this is the smallest component that can —
 * the alternative was making the whole page a Client Component, which would ship the
 * profile reads into the browser.
 *
 * `open` is null when closed rather than a separate boolean, so "closed" and "which
 * tab" cannot disagree, and the drawer keeps no memory of the last tab after closing.
 */
export const ProfileSettingsGraphPanel = ({
  handle,
  rows,
  hasHandle,
  preview,
  displayName = null,
  avatarUrl = null,
}: ProfileSettingsGraphPanelProps) => {
  const [open, setOpen] = useState<FollowDrawerTab | null>(null);

  const counts = {
    followers: rows.find((row) => row.id === 'followers')?.count ?? 0,
    following: rows.find((row) => row.id === 'following')?.count ?? 0,
  };

  return (
    <>
      <ProfileSettingsGraph
        rows={rows}
        hasHandle={hasHandle}
        preview={preview}
        onOpen={handle ? setOpen : undefined}
      />
      {/* Mounted always: `Drawer` animates both directions, which needs an element
          that stays in the document. `initialTab` is re-read on every open because
          `open` going null→tab re-runs this initialiser only if the drawer remounts —
          so the tab is passed as a controlled prop instead (see FollowDrawer). */}
      {handle && (
        <FollowDrawer
          handle={handle}
          viewerHandle={handle}
          displayName={displayName}
          avatarUrl={avatarUrl}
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
