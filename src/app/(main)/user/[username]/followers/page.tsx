import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { auth } from '@/infra/auth/auth';
import { getPublicProfile } from '@/modules/user/services/getPublicProfile';
import { getFollowState } from '@/modules/user/services/getFollowState';
import { getFollowList } from '@/modules/user/services/getFollowList';
import { buildProfileGraphCounts } from '@/modules/user/lib/profileGraph';
import { ProfileGraphPage } from '@/modules/user/components/ProfileGraphPage';
import { PageShell } from '@/shared/ui/PageShell';
import type { ProfileGraphRouteProps } from '@/modules/user/types/profileGraphRoute';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Followers',
};

/**
 * A profile's followers, as a page.
 *
 * Gated by the same rule as the profile itself: whoever can reach the account can
 * reach the graph, because the counts already disclose it. No library read is
 * involved, so an invisible shelf does not hide who follows it.
 */
const FollowersPage = async ({ params }: ProfileGraphRouteProps) => {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) notFound();

  const session = await auth();
  const viewerId = session?.user?.id ?? null;
  const isOwner = viewerId === profile.id;

  const [followState, entries] = await Promise.all([
    getFollowState(profile.id, viewerId),
    getFollowList(profile.id, 'followers', viewerId),
  ]);

  return (
    <PageShell
      title={`${profile.name?.trim() || profile.username} · Followers`}
      back={{ href: `/user/${profile.username}`, label: `Back to @${profile.username}` }}
    >
      <ProfileGraphPage
        kind="followers"
        handle={profile.username}
        displayName={profile.name?.trim() || profile.username}
        counts={buildProfileGraphCounts(profile.username, followState)}
        entries={entries}
        isOwner={isOwner}
        viewerId={viewerId}
      />
    </PageShell>
  );
};

export default FollowersPage;
