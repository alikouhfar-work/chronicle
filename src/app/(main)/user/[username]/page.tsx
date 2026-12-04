import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { IconLock, IconStack2, IconUsers } from '@tabler/icons-react';
import { auth } from '@/infra/auth/auth';
import { getPublicProfile } from '@/modules/user/services/getPublicProfile';
import { getFollowState } from '@/modules/user/services/getFollowState';
import { canViewLibrary } from '@/modules/user/services/canViewLibrary';
import { getProfileLibrary } from '@/modules/user/services/getProfileLibrary';
import { getProfileStats } from '@/modules/user/services/getProfileStats';
import { getProfileSpotlight } from '@/modules/user/services/getProfileSpotlight';
import { getProfileActivity } from '@/modules/user/services/getProfileActivity';
import { getProfileGraphPreview } from '@/modules/user/services/getProfileGraphPreview';
import { VISIBILITY_FROM_DB } from '@/modules/user/lib/libraryVisibility';
import { buildRailStats } from '@/modules/user/lib/railStats';
import { buildProfileGraphCounts } from '@/modules/user/lib/profileGraph';
import { formatJoinedLabel, formatMemberFor } from '@/modules/user/lib/formatJoinedLabel';
import { getAppBaseUrl } from '@/shared/lib/appUrl';
import { DEFAULT_OG_IMAGE_SIZE, defaultOgImageUrl } from '@/shared/lib/ogImage';
import { ProfileRail } from '@/modules/user/components/ProfileRail';
import { ProfileSplitRail } from '@/modules/user/components/ProfileSplitRail';
import { ProfileSpotlight } from '@/modules/user/components/ProfileSpotlight';
import { ProfileActivity } from '@/modules/user/components/ProfileActivity';
import { ProfileLibraryTabs } from '@/modules/user/components/ProfileLibraryTabs';
import { EmptyState } from '@/shared/ui/EmptyState';
import { PageShell } from '@/shared/ui/PageShell';
import type { ProfilePageProps } from '@/modules/user/types/profilePage';
import type { LibraryAccess } from '@/modules/user/types/libraryAccess';
import { EMPTY_PROFILE_STATS, PROFILE_DENIED_COPY } from '@/modules/user/constants';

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

/**
 * The public profile, as a split rail.
 *
 * `PageShell` still renders the only `h1` — the rail is a composition inside the
 * body, not a second heading owner, so this route does not take (and must not
 * take) the dashboard's `ownsHeading` exception. The rail's name is a paragraph.
 *
 * Reading order: who they are (rail) → what they are watching now (spotlight) →
 * what they own (shelf) → what they did (activity). The follow graph is a pair of
 * counts in the rail; its lists are their own routes, because two full lists
 * under the shelf both doubled the page and gave the same people two places to
 * disagree.
 *
 * The library gate is checked once, and every read that could disclose it lives on
 * the permitted branch — the stats included, since a follower count derived from
 * a hidden shelf would leak what the gate protects.
 */
const ProfilePage = async ({ params }: ProfilePageProps) => {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) notFound();

  const session = await auth();
  const viewerId = session?.user?.id ?? null;
  const isOwner = viewerId === profile.id;
  const visibility = VISIBILITY_FROM_DB[profile.libraryVisibility];

  const [followState, permitted] = await Promise.all([
    getFollowState(profile.id, viewerId),
    canViewLibrary(profile.id, profile.libraryVisibility, viewerId),
  ]);

  const libraryAccess: LibraryAccess = permitted
    ? 'granted'
    : visibility === 'private'
      ? 'private'
      : 'followers-only';

  const [stats, library, spotlight, activity] = permitted
    ? await Promise.all([
        getProfileStats(profile.id),
        getProfileLibrary(profile.id),
        getProfileSpotlight(profile.id),
        getProfileActivity(profile.id),
      ])
    : [null, null, null, []];

  const total = library ? library.movies.length + library.shows.length : 0;
  const displayName = profile.name?.trim() || profile.username;
  const graph = buildProfileGraphCounts(profile.username, followState);
  const graphPreview = await getProfileGraphPreview(profile.id);
  const joined = formatJoinedLabel(profile.createdAt);
  const memberFor = formatMemberFor(profile.createdAt);
  const joinedLabel = memberFor ? `${joined} · ${memberFor}` : joined;

  return (
    <PageShell
      width="wide"
      title={displayName}
      ownsHeading
      back={{ href: '/', label: 'Back to dashboard' }}
    >
      <ProfileSplitRail
        rail={
          <ProfileRail
            profile={{ ...profile, libraryVisibility: visibility }}
            stats={buildRailStats(stats ?? EMPTY_PROFILE_STATS)}
            followState={followState}
            isOwner={isOwner}
            libraryAccess={libraryAccess}
            graph={graph}
            graphPreview={graphPreview}
            joinedLabel={joinedLabel}
          />
        }
      >
        {libraryAccess === 'granted' ? (
          <>
            <ProfileSpotlight spotlight={spotlight} isOwner={isOwner} />

            <section aria-labelledby="profile-shelf-heading">
              <div className="mb-[18px] flex flex-wrap items-end justify-between gap-x-[18px] gap-y-3">
                <div>
                  <p className="text-micro font-bold tracking-label text-ink-subtle uppercase">
                    {total} {total === 1 ? 'title' : 'titles'} · {stats?.completedTitles ?? 0}{' '}
                    completed
                  </p>
                  <h2
                    id="profile-shelf-heading"
                    className="mt-[5px] flex items-center gap-2 text-xl font-extrabold tracking-compact text-ink"
                  >
                    <IconStack2 size={16} className="text-accent-ink" aria-hidden />
                    {isOwner ? 'The shelf' : `${displayName}'s shelf`}
                  </h2>
                </div>
              </div>

              {library ? (
                <ProfileLibraryTabs movies={library.movies} shows={library.shows} />
              ) : (
                <EmptyState
                  icon={IconUsers}
                  title="Nothing on the shelf yet"
                  description="This account has not tracked a title yet."
                  compact
                />
              )}
            </section>

            <ProfileActivity items={activity} />
          </>
        ) : (
          <EmptyState
            icon={libraryAccess === 'private' ? IconLock : IconUsers}
            title={libraryAccess === 'private' ? 'Private library' : 'Followers only'}
            description={
              isOwner
                ? 'Your library is hidden from this page. Change who can see it in settings.'
                : libraryAccess === 'private'
                  ? PROFILE_DENIED_COPY.private
                  : PROFILE_DENIED_COPY['followers-only']
            }
          />
        )}
      </ProfileSplitRail>
    </PageShell>
  );
};

export default ProfilePage;
