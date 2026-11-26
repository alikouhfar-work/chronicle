import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { IconLock, IconUsers } from '@tabler/icons-react';
import { auth } from '@/infra/auth/auth';
import { getPublicProfile } from '@/modules/user/services/getPublicProfile';
import { getFollowState } from '@/modules/user/services/getFollowState';
import { getFollowList } from '@/modules/user/services/getFollowList';
import { canViewLibrary } from '@/modules/user/services/canViewLibrary';
import { getProfileLibrary } from '@/modules/user/services/getProfileLibrary';
import { getProfileStats } from '@/modules/user/services/getProfileStats';
import { VISIBILITY_FROM_DB } from '@/modules/user/lib/libraryVisibility';
import { buildProfileStatCells } from '@/modules/user/lib/profileStats';
import { getAppBaseUrl } from '@/shared/lib/appUrl';
import { DEFAULT_OG_IMAGE_SIZE, defaultOgImageUrl } from '@/shared/lib/ogImage';
import { ProfileIdentity } from '@/modules/user/components/ProfileIdentity';
import { ProfileStatStrip } from '@/modules/user/components/ProfileStatStrip';
import { ProfileLibraryTabs } from '@/modules/user/components/ProfileLibraryTabs';
import { FollowList } from '@/modules/user/components/FollowList';
import { EmptyState } from '@/shared/ui/EmptyState';
import { PageShell } from '@/shared/ui/PageShell';
import type { ProfilePageProps } from '@/modules/user/types/profilePage';
import type { LibraryAccess } from '@/modules/user/types/libraryAccess';
import { PROFILE_DENIED_COPY } from '@/modules/user/constants';

export const dynamic = 'force-dynamic';

export const generateMetadata = async ({ params }: ProfilePageProps): Promise<Metadata> => {
  const { username } = await params;
  const profile = await getPublicProfile(username).catch(() => null);
  if (!profile) return { title: 'Profile not found' };

  const displayName = profile.name?.trim() || profile.username;
  const baseUrl = await getAppBaseUrl();
  const description = `${displayName} on Chronicle — their movies, series and watch progress.`;
  const url = `${baseUrl}/user/${profile.username}`;
  const ogImage = defaultOgImageUrl(baseUrl);

  // No per-user portrait here on purpose: an avatar is an arbitrary remote image
  // that may be missing or 404 by share time, and a card with a broken portrait
  // is worse than the product card. The image is the default card, referenced
  // explicitly because declaring `openGraph` stops the root file convention from
  // injecting it.
  return {
    metadataBase: new URL(baseUrl),
    title: displayName,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'profile',
      siteName: 'Chronicle',
      title: displayName,
      description,
      url,
      images: [{ url: ogImage, ...DEFAULT_OG_IMAGE_SIZE }],
    },
    twitter: {
      card: 'summary_large_image',
      title: displayName,
      description,
      images: [ogImage],
    },
  };
};

const ProfilePage = async ({ params }: ProfilePageProps) => {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) notFound();

  const session = await auth();
  const viewerId = session?.user?.id ?? null;
  const isOwner = viewerId === profile.id;
  const visibility = VISIBILITY_FROM_DB[profile.libraryVisibility];

  // The graph is public information on a profile: whoever can see the account
  // can see who follows it and who it follows. The stats are aggregated from
  // the same library the shelf shows, so a refused shelf refuses them too —
  // otherwise the counts would disclose what the gate is protecting.
  const [followState, permitted, followers, following, stats] = await Promise.all([
    getFollowState(profile.id, viewerId),
    canViewLibrary(profile.id, profile.libraryVisibility, viewerId),
    getFollowList(profile.id, 'followers', viewerId),
    getFollowList(profile.id, 'following', viewerId),
    getProfileStats(profile.id),
  ]);

  const libraryAccess: LibraryAccess = permitted
    ? 'granted'
    : visibility === 'private'
      ? 'private'
      : 'followers-only';

  const library = permitted ? await getProfileLibrary(profile.id) : null;
  const total = library ? library.movies.length + library.shows.length : 0;
  const displayName = profile.name?.trim() || profile.username;

  return (
    <PageShell
      width="wide"
      title={displayName}
      back={{ href: '/', label: 'Back to dashboard' }}
    >
      <ProfileIdentity
        profile={{ ...profile, libraryVisibility: visibility }}
        followState={followState}
        isOwner={isOwner}
        libraryAccess={libraryAccess}
      />

      {libraryAccess === 'granted' && <ProfileStatStrip cells={buildProfileStatCells(stats)} />}

      <section className="space-y-5" aria-labelledby="profile-shelf-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 id="profile-shelf-heading" className="text-base font-bold text-ink">
            {isOwner ? 'Your shelf' : `${displayName}'s shelf`}
          </h2>
          {libraryAccess === 'granted' && (
            <span className="text-xs text-ink-muted tabular-nums">
              {total} {total === 1 ? 'title' : 'titles'}
            </span>
          )}
        </div>

        {libraryAccess === 'granted' && library ? (
          <ProfileLibraryTabs movies={library.movies} shows={library.shows} />
        ) : (
          <EmptyState
            icon={libraryAccess === 'private' ? IconLock : IconUsers}
            title={libraryAccess === 'private' ? 'Private library' : 'Followers only'}
            description={
              isOwner
                ? 'Your library is hidden from this page. Change who can see it above.'
                : libraryAccess === 'private'
                  ? PROFILE_DENIED_COPY.private
                  : PROFILE_DENIED_COPY['followers-only']
            }
          />
        )}
      </section>

      <div className="grid gap-8 border-t border-line pt-8 lg:grid-cols-2">
        <FollowList kind="followers" entries={followers} isOwner={isOwner} />
        <FollowList kind="following" entries={following} isOwner={isOwner} />
      </div>
    </PageShell>
  );
};

export default ProfilePage;
