/**
 * Skeleton for the unified results view. It mirrors the real layout — a header
 * row, a poster grid, then the two-column people/users band — so the page does
 * not jump when the data lands.
 */
export const SearchResultLoading = () => {
  return (
    <article className="animate-fade-in space-y-8 font-sans select-none" aria-busy="true">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <div className="h-4 w-48 animate-pulse rounded-xs bg-surface-strong" />
        <div className="h-6 w-24 animate-pulse rounded-pill bg-surface-strong" />
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2 border-b border-line pb-2.5">
          <div className="size-3.5 animate-pulse rounded-xs bg-surface-strong" />
          <div className="h-3 w-32 animate-pulse rounded-xs bg-surface-strong" />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="glass-card flex h-full w-full flex-col overflow-hidden rounded-card border border-line"
            >
              <div className="aspect-3/4 w-full animate-pulse bg-surface-raised" />
              <div className="space-y-2 p-4">
                <div className="h-3.5 w-4/5 animate-pulse rounded-xs bg-surface-strong" />
                <div className="h-3 w-3/5 animate-pulse rounded-xs bg-surface-strong/80" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {[0, 1].map((column) => (
          <div key={column} className="space-y-3">
            <div className="flex items-center gap-2 border-b border-line pb-2.5">
              <div className="size-3.5 animate-pulse rounded-xs bg-surface-strong" />
              <div className="h-3 w-24 animate-pulse rounded-xs bg-surface-strong" />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="glass-card flex items-center gap-3 rounded-card border border-line p-3"
                >
                  <div className="size-14 shrink-0 animate-pulse rounded-pill bg-surface-strong" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="h-3 w-3/4 animate-pulse rounded-xs bg-surface-strong" />
                    <div className="h-2.5 w-1/2 animate-pulse rounded-xs bg-surface-strong/80" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
};
