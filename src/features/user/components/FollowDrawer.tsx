'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IconChevronRight, IconSearch, IconUserCheck, IconUsers } from '@tabler/icons-react';
import { Avatar } from '@/shared/ui/Avatar';
import { Drawer } from '@/shared/ui/Drawer';
import { Skeleton } from '@/shared/ui/Skeleton';
import { EmptyState } from '@/shared/ui/EmptyState';
import { loadFollowDrawer } from '@/app/_components/loadFollowDrawer';
import { FOLLOW_LIST_COPY } from '@/features/user/constants';
import type { FollowDrawerProps, FollowDrawerTab, FollowDrawerEntry } from '@/shared/types/drawer';

type Answer = { tab: FollowDrawerTab; entries: FollowDrawerEntry[]; error: string | null };

const TABS: readonly { id: FollowDrawerTab; label: string }[] = [
  { id: 'followers', label: 'Followers' },
  { id: 'following', label: 'Following' },
];

/**
 * Followers and following, as a drawer over the page that shows the counts.
 *
 * Why a drawer rather than the routes: the counts are already on the page, so following
 * one cost a navigation, and on settings it cost a navigation back. The routes stay —
 * they are the only version that can be linked to.
 *
 * The tab is CONTROLLED by the caller (`tab` / `onTabChange`). `Drawer` stays mounted so
 * both directions can transition, which means a `useState` initialiser here would run
 * once on first paint — while shut — and then remember whichever tab was browsed last.
 * Owning it in the wrapper also means closing resets it for free, with no reset effect.
 */
export const FollowDrawer = ({
  handle,
  open,
  onClose,
  tab,
  onTabChange,
  counts,
  viewerHandle,
  displayName,
  avatarUrl,
}: FollowDrawerProps) => {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  // One read per (tab, open) pair. `answer.tab` tags the response, so a slow followers
  // read cannot paint itself over the following tab — the derive-don't-store rule the
  // palette's search follows too.
  useEffect(() => {
    if (!open) return;
    if (answer?.tab === tab) return;

    let cancelled = false;
    void loadFollowDrawer(handle, tab).then((result) => {
      if (cancelled) return;
      if (result.ok) setAnswer({ tab, entries: result.entries, error: null });
      else setFailed(result.error);
    });

    return () => {
      cancelled = true;
    };
  }, [open, tab, handle, answer]);

  const settled = answer?.tab === tab ? answer : null;
  const loading = open && settled === null && failed === null;
  const entries = settled?.entries ?? [];
  const copy = FOLLOW_LIST_COPY[tab];

  // A plain filter, not a `useMemo`: `entries` is itself derived from `settled`, so
  // memoising the derivation would guard a value that already changes identity each
  // render. The lists are capped at 100 rows; the sort of filter this is costs nothing.
  const query = filter.trim().toLowerCase();
  const shown = query
    ? entries.filter(
        (entry) =>
          (entry.name ?? '').toLowerCase().includes(query) ||
          entry.username.toLowerCase().includes(query),
      )
    : entries;

  /* Whether this is the viewer's own graph. On your own drawer "you follow them" and
     "they follow you" are the same edge for the followers tab and vacuously true for
     the following tab; on someone else's profile they are different facts, so the copy
     has to change rather than guess. */
  const isOwnGraph = viewerHandle !== null && handle === viewerHandle;

  /* The one fact a per-row badge cannot express at a glance. */
  const mutuals = entries.filter((entry) => entry.isFollowed).length;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      label="Followers and following"
      title="Community"
      description={`@${handle}`}
      faceName={displayName}
      faceImage={avatarUrl}
      footer={
        <>
          {/* `isFollowed` is the VIEWER's edge toward each row, not the row's edge toward
              the viewer — the footer used to claim "N follow you back", which was the
              opposite relationship on the following tab. In the viewer's own drawer the
              two readings coincide; on someone else's they do not. */}
          <span className="inline-flex items-center gap-1.5">
            <IconUsers size={12} aria-hidden />
            <b className="font-bold text-ink-secondary tabular-nums">{mutuals}</b>{' '}
            {isOwnGraph
              ? `follow${mutuals === 1 ? 's' : ''} you back`
              : `you follow${mutuals === 1 ? '' : ' back'}`}
          </span>
          <span className="ml-auto tabular-nums">
            {entries.length} {entries.length === 1 ? 'account' : 'accounts'}
          </span>
        </>
      }
    >
      {/* Segmented tabs, not an underlined strip: a border-bottom strip sat one rule away
          from the panel's own header rule and the drawer read as three stacked bars. A
          filled group reads as one control with two positions. */}
      <div className="shrink-0 px-3 pt-3">
        <div className="flex gap-1 rounded-control border border-line bg-surface-sunken p-1">
          {TABS.map(({ id, label }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setFailed(null);
                  setFilter('');
                  onTabChange(id);
                }}
                aria-current={active ? 'true' : undefined}
                className={`flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xs text-xs font-bold transition-all duration-200 ${
                  active
                    ? 'bg-surface-raised text-ink shadow-card'
                    : 'text-ink-muted hover:bg-surface-soft hover:text-ink-secondary'
                }`}
              >
                {label}
                <span
                  className={`rounded-pill px-1.5 py-px text-micro font-semibold tabular-nums transition-colors duration-200 ${
                    active ? 'bg-accent-soft text-accent-ink' : 'bg-surface-soft text-ink-subtle'
                  }`}
                >
                  {counts[id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Not decoration: these lists are capped at 100 rows and the drawer opens over the
          page the user was already scanning. Hidden below seven rows, where a filter
          would be more chrome than list. */}
      {!failed && entries.length > 6 && (
        <div className="shrink-0 px-3 pt-2.5">
          <div className="relative">
            <IconSearch
              size={13}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-ink-subtle"
            />
            <input
              type="text"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder={`Filter ${tab}`}
              aria-label={`Filter ${tab}`}
              className="h-9 w-full rounded-control border border-line-control bg-surface-soft pr-3 pl-8 text-xs text-ink transition-colors placeholder:text-ink-subtle hover:border-line-strong focus-visible:border-accent-line"
            />
          </div>
        </div>
      )}

      {failed && (
        <p className="mx-auto max-w-[40ch] px-4 py-10 text-center text-xs leading-relaxed text-ink-muted">
          {failed}
        </p>
      )}

      {!failed && loading && <FollowDrawerSkeleton rows={Math.min(counts[tab], 6) || 4} />}

      {!failed && !loading && entries.length === 0 && (
        /* A dashed CARD, inset from the panel edges. `EmptyState` is full-width with its
           own internal padding, so it cannot be inset by a wrapper — the wrapper's
           gutter is what the card would fill. Passing the gutter as `className` insets
           the card itself, which is what keeps it off the edges. */
        <EmptyState
          icon={copy.icon}
          title={copy.emptyTitle}
          description={copy.emptyOther}
          compact
          className="mx-3 mt-3 mb-4"
        />
      )}

      {/* A filter that matches nobody is not an empty list. Saying "nobody follows this
          account" because the filter missed would be a wrong answer, not a slow one. */}
      {!failed && !loading && entries.length > 0 && shown.length === 0 && (
        <p className="px-4 py-8 text-center text-xs text-ink-muted">
          Nobody here matches “{filter.trim()}”.
        </p>
      )}

      {!failed && !loading && shown.length > 0 && (
        <ul className="m-0 list-none space-y-1.5 p-3">
          {shown.map((entry) => (
            <li key={entry.id}>
              <Link
                href={`/user/${entry.username}`}
                onClick={onClose}
                /* A card, not a line in a table: the drawer is its own layer, so its rows
                   need their own surface instead of inheriting the page's hairlines. */
                className="group relative flex min-h-14 items-center gap-3 overflow-hidden rounded-control border border-line bg-surface-soft py-2.5 pr-2.5 pl-3 transition-all duration-200 ease-out hover:-translate-y-px hover:border-accent-line hover:bg-surface-raised hover:shadow-card"
              >
                {/* An accent edge that lights up on hover, rather than repainting the
                    whole border: it points at the row being addressed and leaves the rest
                    of the card alone. */}
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-[2px] bg-accent-strong opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-linear-to-r from-accent-bright/10 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                />
                <Avatar
                  name={entry.name || entry.username}
                  image={entry.image}
                  size="md"
                  className="transition-transform duration-200 group-hover:scale-105"
                />
                <span className="relative min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-ink transition-colors group-hover:text-accent-tint">
                    {entry.name?.trim() || entry.username}
                  </span>
                  <span className="block truncate text-micro text-ink-muted">
                    @{entry.username}
                  </span>
                </span>
                {entry.isFollowed ? (
                  <span className="relative flex shrink-0 items-center gap-1 rounded-pill border border-accent-line bg-accent-soft px-2 py-0.5 text-micro font-semibold text-accent-ink transition-colors group-hover:border-accent-ink">
                    <IconUserCheck size={10} aria-hidden />
                    {isOwnGraph ? 'Follows you' : 'Following'}
                  </span>
                ) : (
                  /* The affordance fades in on hover: twenty rows of a permanent chevron
                     makes twenty equal-weight buttons, and this row's only job is to be
                     somewhere to go. A mutual gets the badge instead — that is a fact, not
                     an action. */
                  <IconChevronRight
                    size={14}
                    aria-hidden
                    className="relative shrink-0 text-accent-ink opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
};

/**
 * The drawer's loading state: the same geometry the loaded list will take.
 *
 * Card border, radius, padding, avatar size and both text lines match the real markup,
 * so the panel does not change height when the data lands. A generic spinner would be
 * smaller than the list and make the drawer jump.
 */
const FollowDrawerSkeleton = ({ rows }: { rows: number }) => (
  <div aria-busy="true" aria-label="Loading list" className="space-y-1.5 p-3">
    {[...Array(rows)].map((_, index) => (
      <div
        key={index}
        className="flex min-h-14 items-center gap-3 rounded-control border border-line bg-surface-soft py-2.5 pr-2.5 pl-3"
      >
        <Skeleton className="size-9 shrink-0 rounded-pill" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-3.5 w-28 rounded-xs" />
          <Skeleton className="h-2.5 w-20 rounded-xs" />
        </div>
      </div>
    ))}
  </div>
);
