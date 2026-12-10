'use client';

import { useParams } from 'next/navigation';

/**
 * The seasons panel's shape: the season rail on the left and the selected
 * season's episode list on the right, in the same 3/4-column grid the live
 * component uses (a 4-column skeleton on `md` was one column narrower than the
 * page it previewed and shifted every row when the data arrived).
 *
 * A movie has nothing between the header and the discussion, so its preview is
 * only the header and the tabs. `loading.tsx` is not given the route params, so
 * the media type comes from the segment itself.
 */
export const LibraryDetailsSkeleton = () => {
  const { slug } = useParams<{ slug?: string[] }>();

  if (slug?.[0] === 'movie') return null;

  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-6 md:grid-cols-3 lg:grid-cols-4">
      {/* Season rail */}
      <div className="min-w-0 shrink-0 space-y-3">
        <div className="h-3.5 w-20 animate-pulse rounded-xs bg-surface-strong/80" />
        <div className="flex max-w-full min-w-0 flex-row gap-2 overflow-x-auto pb-2 md:flex-col md:overflow-visible md:pb-0">
          {[1, 2, 3].map((season) => (
            <div
              key={season}
              className="glass-card flex min-w-35 items-center justify-between gap-2 rounded-card border border-line px-4 py-3 md:min-w-0"
            >
              <div className="flex items-center gap-2">
                <div className="h-3.5 w-3.5 animate-pulse rounded-xs bg-surface-strong" />
                <div className="h-3 w-16 animate-pulse rounded-xs bg-surface-strong" />
              </div>
              <div className="h-4 w-8 animate-pulse rounded-pill bg-surface-soft" />
            </div>
          ))}
        </div>
      </div>

      {/* Selected season: header line with the season's bulk action, then rows */}
      <div className="min-w-0 space-y-3.5 md:col-span-2 lg:col-span-3">
        <div className="flex items-center justify-between gap-3 border-b border-line pb-2">
          <div className="flex items-baseline gap-2">
            <div className="h-6 w-48 animate-pulse rounded-xs bg-surface-strong" />
            <div className="h-3 w-8 animate-pulse rounded-xs bg-surface-strong/70" />
          </div>
          <div className="size-8 animate-pulse rounded-control border border-line-control bg-surface-soft" />
        </div>

        <div className="space-y-2">
          {[1, 2, 3].map((episode) => (
            <div
              key={episode}
              className="glass-card relative flex items-start gap-3.5 rounded-card border border-line p-4"
            >
              <div className="mt-0.5 size-7 shrink-0 animate-pulse rounded-pill bg-surface-strong" />

              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="h-3.5 w-16 animate-pulse rounded-xs bg-accent-strong/30" />
                  <div className="h-3.5 w-20 animate-pulse rounded-xs bg-surface-strong" />
                </div>

                <div className="h-5 w-48 animate-pulse rounded-xs bg-surface-strong" />
                <div className="space-y-1.5 pt-1">
                  <div className="h-3.5 w-4/5 animate-pulse rounded-xs bg-surface-strong/80" />
                  <div className="h-3.5 w-3/5 animate-pulse rounded-xs bg-surface-strong/70" />
                </div>
              </div>

              {/* The episode card's right-hand control is `RewatchHistoryButton`, an
                  `IconButton size="md"`: 32px square at `rounded-control`. */}
              <div className="size-8 shrink-0 animate-pulse self-center rounded-control bg-surface-soft" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
