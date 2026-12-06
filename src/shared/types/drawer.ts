import type { ReactNode } from 'react';

/**
 * Which edge the panel docks to, and so which way it slides.
 *
 * `left` is the default because a drawer opens over content the user was reading, and
 * the reading column in this app starts at the left — docking right puts the panel over
 * the empty half of a wide viewport and reads as a notification, not as a layer.
 */
export type DrawerSide = 'left' | 'right' | 'bottom';

export type DrawerProps = {
  open: boolean;
  onClose: () => void;
  /** Accessible name for the panel; required, because a drawer with no name is a trap. */
  label: string;
  title: string;
  description?: string;
  children: ReactNode;
  /**
   * A pinned summary row under the scrolling body. Optional, and it exists so a total
   * can stay visible while the list scrolls — repeating it at the top only helps until
   * the user scrolls.
   */
  footer?: ReactNode;

  /** The subject's face and name, for the header. Omit for a panel with no subject. */
  faceName?: string | null;
  faceImage?: string | null;
  /** `left` unless a panel has a reason to sit elsewhere. Set by the caller. */
  side?: DrawerSide;
};

/** One direction of the follow graph, as the drawer's own tab strip. */
export type FollowDrawerTab = 'followers' | 'following';

export type FollowDrawerProps = {
  handle: string;
  open: boolean;
  onClose: () => void;
  /**
   * The tab to show, CONTROLLED by the caller.
   *
   * Controlled rather than initialised because `Drawer` stays mounted so it can
   * animate both ways: a `useState` initialiser would run once, on first paint while
   * shut, and then remember whichever tab was browsed last. Owning the tab in the
   * wrapper also means closing (which sets it to null) resets it for free, instead of
   * needing a reset-in-effect.
   */
  tab: FollowDrawerTab;
  onTabChange: (tab: FollowDrawerTab) => void;
  /** The counts known at render time, so the tabs can label themselves before the read. */
  counts: { followers: number; following: number };
  /**
   * The signed-in viewer's handle, when they have one.
   *
   * Needed because `isFollowed` describes the VIEWER's edge, and the copy about it
   * differs: on your own drawer "you follow them" and "they follow you" coincide, on
   * someone else's they are opposite relationships. Without this the footer claimed
   * "N follow you back" while showing rows the viewer follows.
   */
  viewerHandle: string | null;

  /** Display name behind `handle`, so the header can show a face rather than a bare @. */
  displayName: string | null;
  avatarUrl: string | null;
};

/**
 * The shape the server returns for one direction. Deliberately not the page's
 * `FollowListEntry` — the drawer must render a skeleton of the SAME row, so the row
 * height is part of the contract and both sides read it from one place.
 */
export type FollowDrawerData =
  | { ok: true; entries: FollowDrawerEntry[] }
  | { ok: false; error: string };

export type FollowDrawerEntry = {
  id: string;
  /** Never null: a row without a handle has no profile to link to and is filtered out. */
  username: string;
  name: string | null;
  image: string | null;
  isFollowed: boolean;
};
