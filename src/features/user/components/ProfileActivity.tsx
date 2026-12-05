import Link from 'next/link';
import { IconArrowUpRight, IconHistory } from '@tabler/icons-react';
import { MediaPosterImage } from '@/shared/ui/MediaPosterImage';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ProfileActivityTime } from '@/features/user/components/ProfileActivityTime';
import { PROFILE_ACTIVITY_COPY, PROFILE_ACTIVITY_HEAD } from '@/features/user/constants/profileActivity';
import type { ProfileActivityProps } from '@/features/user/types/profileActivity';

/**
 * The activity spine: what happened, in order.
 *
 * A poster grid can say what someone owns; it cannot say what they did last
 * Tuesday. This is the one surface on the profile that answers that, and it reads
 * only rows that carry a real timestamp — the service refuses `updatedAt`, which
 * moves on any edit and would report a rating change as a watch.
 *
 * Rows follow the sheet exactly: a hairline rule between rows, a 32×45 poster, an
 * uppercase action in the status tone, the title, one line of detail, and the
 * relative time pinned right. Two columns on desktop — six rows in one column
 * push the shelf too far down — and one at mobile where wrapping is free.
 *
 * The section head carries the same "All activity" link the sheet does; it points
 * at the nearest real surface (the shelf's own page is the only full archive this
 * app has, and activity has no separate route yet).
 */
export const ProfileActivity = ({ items }: ProfileActivityProps) => (
  <section aria-labelledby="profile-activity-heading" className="border-t border-line pt-[26px]">
    <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
      <h2
        id="profile-activity-heading"
        className="flex items-center gap-2 text-lg font-extrabold tracking-compact text-ink"
      >
        <IconHistory size={15} className="text-accent-ink" aria-hidden />
        {PROFILE_ACTIVITY_HEAD.title}
      </h2>
      <Link
        href="/library"
        className="inline-flex items-center gap-[4px] text-micro font-bold text-accent-ink transition-colors hover:text-accent-bright"
      >
        {PROFILE_ACTIVITY_HEAD.link}
        <IconArrowUpRight size={11} aria-hidden />
      </Link>
    </div>

    {items.length === 0 ? (
      <EmptyState
        icon={IconHistory}
        title={PROFILE_ACTIVITY_HEAD.emptyTitle}
        description={PROFILE_ACTIVITY_HEAD.emptyDescription}
        compact
      />
    ) : (
      <ol className="grid gap-x-[26px] gap-y-0 md:grid-cols-2">
        {items.map((item) => {
          const copy = PROFILE_ACTIVITY_COPY[item.kind];

          return (
            <li
              key={item.id}
              className="border-b border-line last:border-b-0 md:[&:nth-last-child(2)]:border-b-0"
            >
              <Link
                href={item.href}
                className="group flex items-center gap-[11px] py-2.5 transition-colors hover:bg-surface-soft"
              >
                <span className="relative h-[45px] w-8 shrink-0 overflow-hidden rounded-[6px] border border-line bg-surface-strong">
                  <MediaPosterImage
                    title={item.title}
                    path={item.posterPath}
                    alt=""
                    size="w185"
                    sizes="32px"
                    className="object-cover"
                  />
                </span>

                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-micro font-bold tracking-label uppercase ${
                      copy.tone === 'success' ? 'text-success' : 'text-accent-ink'
                    }`}
                  >
                    {copy.verb}
                  </span>
                  <span className="mt-px block truncate text-xs font-bold text-ink transition-colors group-hover:text-accent-ink">
                    {item.title}
                  </span>
                  <span className="mt-px block truncate text-micro text-ink-muted">
                    {item.detail}
                  </span>
                </span>

                <ProfileActivityTime at={item.at} />
              </Link>
            </li>
          );
        })}
      </ol>
    )}
  </section>
);
