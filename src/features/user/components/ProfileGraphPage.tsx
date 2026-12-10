import { IconUsers } from '@tabler/icons-react';
import { FollowList } from '@/features/user/components/FollowList';
import { PROFILE_GRAPH_COPY } from '@/features/user/constants';
import type { ProfileGraphPageProps } from '@/features/user/types/profileGraph';
import { TabNav } from '@/shared/ui/TabNav';

/**
 * One direction of the follow graph, as its own page.
 *
 * It exists because the profile's rail can only show a count: a `#fragment` into
 * a `force-dynamic` page does not scroll (the hash is applied before the content
 * streams), and printing both lists under the shelf doubled the page. A route is
 * also the only version of this that can be linked to, shared, or bookmarked.
 *
 * The tab strip is links, not client state — two addresses, so the back button
 * and a copied URL both behave.
 */
export const ProfileGraphPage = ({
  kind,
  handle,
  displayName,
  counts,
  entries,
  isOwner,
}: ProfileGraphPageProps) => {
  const copy = PROFILE_GRAPH_COPY[kind];

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-xs text-ink-muted">
          <span className="font-semibold text-ink-secondary">{displayName}</span> · @{handle}
        </p>
        <p className="text-micro text-ink-subtle">
          {copy.description}
        </p>
      </div>

      <TabNav
        ariaLabel="Follow graph sections"
        activeId={kind}
        items={[
          {
            id: 'followers',
            label: 'Followers',
            count: counts.followers,
            href: counts.followersHref,
          },
          {
            id: 'following',
            label: 'Following',
            count: counts.following,
            href: counts.followingHref,
          },
        ]}
      />

      <FollowList kind={kind} entries={entries} isOwner={isOwner} />

      <p className="flex items-center gap-2 text-micro text-ink-subtle">
        <IconUsers size={13} aria-hidden />
        Followers and following are public on every profile.
      </p>
    </section>
  );
};

