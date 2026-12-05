'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IconUserCheck } from '@tabler/icons-react';
import { Avatar } from '@/shared/ui/Avatar';
import { EmptyState } from '@/shared/ui/EmptyState';
import { FOLLOW_LIST_COLLAPSED_ROWS, FOLLOW_LIST_COPY } from '@/features/user/constants';
import type { FollowListProps } from '@/features/user/types/followList';

/**
 * One direction of the follow graph as a compact list. Deliberately read-only:
 * the profile header owns the follow action, so a row here cannot start an
 * unintended follow/unfollow from a mis-click.
 *
 * Rows are divided by hairlines inside one panel instead of each being its own
 * card — twenty cards make twenty equal-weight objects, and the graph is a list,
 * not a collection of destinations.
 */
export const FollowList = ({ kind, entries, isOwner = false }: FollowListProps) => {
  const [expanded, setExpanded] = useState(false);
  const copy = FOLLOW_LIST_COPY[kind];
  // Tautological on your own following list; meaningful everywhere else.
  const showBadge = !(isOwner && kind === 'following');
  const visible = expanded ? entries : entries.slice(0, FOLLOW_LIST_COLLAPSED_ROWS);
  const hidden = entries.length - visible.length;

  return (
    <section id={kind} className="scroll-mt-24 space-y-3" aria-label={copy.label}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-bold text-ink">{copy.label}</h2>
        <span className="text-micro font-semibold text-ink-muted tabular-nums">
          {entries.length}
        </span>
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={copy.icon}
          title={copy.emptyTitle}
          description={isOwner ? copy.emptyOwn : copy.emptyOther}
          compact
        />
      ) : (
        <>
          <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {visible.map((entry) => (
              <li key={entry.id}>
                <Link
                  href={`/user/${entry.username}`}
                  className="flex min-h-14 items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-surface-soft-hover"
                >
                  <Avatar name={entry.name || entry.username} image={entry.image} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold text-ink">
                      {entry.name?.trim() || entry.username}
                    </span>
                    <span className="block truncate text-micro text-ink-muted">
                      @{entry.username}
                    </span>
                  </span>
                  {showBadge && entry.isFollowed && (
                    <span className="flex shrink-0 items-center gap-1 rounded-pill border border-accent-line bg-accent-soft px-2 py-0.5 text-micro font-semibold text-accent-ink">
                      <IconUserCheck size={10} aria-hidden />
                      Following
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>

          {hidden > 0 && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="min-h-11 w-full cursor-pointer rounded-control border border-line bg-surface-soft px-4 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:bg-surface-soft-hover hover:text-ink"
            >
              Show all {entries.length}
            </button>
          )}
        </>
      )}
    </section>
  );
};
