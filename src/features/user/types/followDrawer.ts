import type { FollowDrawerEntry, FollowDrawerTab } from '@/shared/types/drawer';

/** One settled read of a drawer tab, tagged with the tab it belongs to. */
export type Answer = {
  tab: FollowDrawerTab;
  entries: FollowDrawerEntry[];
  error: string | null;
};
