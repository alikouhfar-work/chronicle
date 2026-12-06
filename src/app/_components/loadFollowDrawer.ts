'use server';

import { auth } from '@/infra/auth/auth';
import { getFollowList } from '@/features/user/server';
import { getPublicProfile } from '@/features/user/server';
import type { FollowDrawerData, FollowDrawerTab } from '@/shared/types/drawer';

/**
 * One direction of the follow graph, for the drawer.
 *
 * The drawer exists because the lists' own routes cost a navigation to see who
 * follows whom, and on the settings page it cost a navigation back. This read is
 * smaller than the page's on purpose — the rows need a face, a name and a handle,
 * not the page's counts and tabs — and it re-checks visibility rather than trusting
 * the caller, because a server action is a public endpoint.
 */
export const loadFollowDrawer = async (
  handle: string,
  tab: FollowDrawerTab,
): Promise<FollowDrawerData> => {
  try {
    const session = await auth().catch(() => null);
    const viewerId = session?.user?.id ?? null;

    const profile = await getPublicProfile(handle);
    if (!profile) return { ok: false, error: 'That profile no longer exists.' };

    const entries = await getFollowList(profile.id, tab, viewerId);

    return {
      ok: true,
      // `getFollowList` already drops rows without a handle, but its return type
      // cannot express that (the underlying `PublicUser.username` is nullable), so
      // the narrow is made explicit here rather than asserted.
      entries: entries.flatMap((entry) =>
        entry.username
          ? [
              {
                id: entry.id,
                username: entry.username,
                name: entry.name,
                image: entry.image,
                isFollowed: entry.isFollowed,
              },
            ]
          : [],
      ),
    };
  } catch {
    return { ok: false, error: 'Could not load this list right now.' };
  }
};
