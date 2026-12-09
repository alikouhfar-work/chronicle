import { IconMessage } from '@tabler/icons-react';

/**
 * Stable-size fallback for the Suspense boundary around MediaCommentTabs.
 * The strip is drawn the way `Tabs` draws it — labels on a hairline, 44px tall —
 * rather than the pill pair it used to be, so the loaded tabs land on the same
 * baseline, and the panel keeps its reserved height so hydration does not shift
 * the page.
 */
export const MediaCommentTabsSkeleton = () => (
  <section className="w-full" aria-label="Loading comments" aria-busy="true">
    <div className="flex items-center gap-5 border-b border-line">
      {[1, 2].map((tab) => (
        <div
          key={tab}
          className="-mb-px flex min-h-11 items-center border-b-2 border-transparent px-0.5"
        >
          <div className="h-4 w-20 animate-pulse rounded-xs bg-surface-strong motion-reduce:animate-none" />
        </div>
      ))}
    </div>
    <div className="mt-4 min-h-[26rem] space-y-4 sm:min-h-[28rem]">
      <div className="glass-card flex items-center gap-2 rounded-card border border-line p-5 text-xs text-ink-subtle">
        <IconMessage size={15} />
        Loading the discussion…
      </div>
      <div className="glass-card h-36 animate-pulse rounded-card border border-line motion-reduce:animate-none" />
    </div>
  </section>
);

export default MediaCommentTabsSkeleton;
