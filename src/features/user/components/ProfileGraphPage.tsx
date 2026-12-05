import Link from 'next/link';
import { IconUsers } from '@tabler/icons-react';
import { FollowList } from '@/features/user/components/FollowList';
import { PROFILE_GRAPH_COPY } from '@/features/user/constants';
import type { ProfileGraphPageProps } from '@/features/user/types/profileGraph';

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

      <nav
        aria-label="Follow graph sections"
        className="flex items-center gap-5 border-b border-line"
      >
        <GraphTab
          href={counts.followersHref}
          label="Followers"
          count={counts.followers}
          active={kind === 'followers'}
        />
        <GraphTab
          href={counts.followingHref}
          label="Following"
          count={counts.following}
          active={kind === 'following'}
        />
      </nav>

      <FollowList kind={kind} entries={entries} isOwner={isOwner} />

      <p className="flex items-center gap-2 text-micro text-ink-subtle">
        <IconUsers size={13} aria-hidden />
        Followers and following are public on every profile.
      </p>

      <Link
        href={`/user/${handle}`}
        className="inline-flex min-h-10 items-center gap-2 rounded-control border border-line px-3.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
      >
        Back to @{handle}&apos;s profile
      </Link>
    </section>
  );
};

const GraphTab = ({
  href,
  label,
  count,
  active,
}: {
  href: string;
  label: string;
  count: number;
  active: boolean;
}) => (
  <Link
    href={href}
    aria-current={active ? 'page' : undefined}
    className={`-mb-px flex min-h-11 items-center gap-2 border-b-2 px-0.5 text-sm transition-colors ${
      active
        ? 'border-accent-strong font-bold text-ink'
        : 'border-transparent font-medium text-ink-muted hover:border-line-strong hover:text-ink-secondary'
    }`}
  >
    {label}
    <span
      className={`rounded-pill px-1.5 py-0.5 text-micro font-semibold tabular-nums ${
        active ? 'bg-accent-soft text-accent-ink' : 'bg-surface-soft text-ink-muted'
      }`}
    >
      {count}
    </span>
  </Link>
);
