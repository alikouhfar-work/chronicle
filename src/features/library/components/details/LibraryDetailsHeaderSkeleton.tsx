/**
 * The header's shape, before the data: poster with its two badges, the title and the
 * facts beside it, and the same controls the live header ends on — the "Tracking
 * Status" label + 32px state bar, and the action controls at the panel's end.
 *
 * Every stub is placed from a measurement of the live header (see the controls block),
 * so swapping the skeleton for the real card moves nothing: 1216×402 at 1440, and at
 * 390 only the synopsis wraps past the five stubs. The action stub is Share alone,
 * because an unwatched movie and a completed show both render exactly that; a watched
 * movie adds the watch control beside it.
 */
export const LibraryDetailsHeaderSkeleton = () => {
  return (
    <section className="glass-panel relative flex flex-col gap-7 overflow-visible rounded-card border border-line p-6 md:flex-row md:p-8">
      <div className="pointer-events-none absolute top-0 right-1/4 h-80 w-80 rounded-pill bg-accent-bright/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-10 h-72 w-72 rounded-pill bg-info-soft blur-3xl" />

      {/* Poster: badges only — the title sits in the copy column. */}
      <div className="relative mx-auto flex aspect-2/3 w-full max-w-65 shrink-0 animate-pulse flex-col justify-between overflow-hidden rounded-card border border-line bg-surface-raised/90 p-4 shadow-panel select-none sm:max-w-72 md:mx-0 md:w-56 md:max-w-none">
        <div className="flex items-start justify-between gap-2">
          <div className="h-5 w-16 rounded-pill bg-surface-soft-hover" />
          <div className="h-5 w-12 rounded-pill bg-surface-soft-hover" />
        </div>
      </div>

      {/* Copy column: the h1, the tagline, the badges, the synopsis, the controls. */}
      <div className="relative z-10 flex w-full min-w-0 flex-1 flex-col justify-between space-y-5">
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="h-8 w-64 animate-pulse rounded-xs bg-surface-strong sm:w-80" />
            <div className="h-3.5 w-40 animate-pulse rounded-xs bg-surface-strong/70" />
          </div>

          {/* One wrapping badge row, like the live one: the genre count decides how
              many pills there are, so a hardcoded two-row stub was always wrong for
              some title (it over-reserved 32px on a film with two genres). */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="h-5 w-20 animate-pulse rounded-pill border border-line bg-surface-soft" />
            <div className="h-5 w-16 animate-pulse rounded-pill border border-line bg-surface-soft" />
            <div className="h-5 w-24 animate-pulse rounded-pill border border-accent-line bg-accent-bright/15" />
            <div className="h-5 w-20 animate-pulse rounded-pill border border-accent-line bg-accent-bright/15" />
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="h-4 w-24 animate-pulse rounded-xs bg-surface-strong/80" />
            <div className="space-y-2">
              {/* The copy column is far narrower on a phone, so the same synopsis wraps
                  onto more lines there: 5 stubs below `sm`, 4 above it. */}
              {[1, 2, 3, 4, 5].map((line) => (
                <div
                  key={line}
                  className={`h-3.5 animate-pulse rounded-xs bg-surface-strong ${
                    line === 5 ? 'w-2/3 sm:hidden' : line === 4 ? 'w-4/5' : 'w-full'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Controls, at the live header's measurements: the "Tracking Status" label +
            its 32px state bar on the left, and a single action control on the right —
            Share (75×32). That is the most common shape: an untouched movie shows only
            Share, a completed show only Share, and a TV title with a bulk write one
            32×32 menu trigger. A watched movie adds its `Watched · n` control (~127px)
            beside Share, so the stub under-reserves there rather than over-reserving on
            every first visit. */}
        <div className="flex w-full min-w-0 flex-col items-start justify-between gap-5 border-t border-line pt-4 sm:flex-row sm:items-end">
          <div className="w-full min-w-0 space-y-2 sm:flex-1">
            <div className="h-3 w-24 animate-pulse rounded-xs bg-surface-strong" />
            <div className="flex w-fit flex-wrap gap-1 rounded-control border border-line bg-surface-raised p-0.5">
              {/* The segments are `Button size="sm"` now; these are their measured
                  widths on the live switch (Plan to Watch 114, Watching 89,
                  Completed 101, Dropped 87), not the old pill row's. */}
              {['w-[114px]', 'w-[89px]', 'w-[101px]', 'w-[87px]'].map((width) => (
                <div
                  key={width}
                  className={`h-control-sm ${width} animate-pulse rounded-xs bg-surface-soft`}
                />
              ))}
            </div>
          </div>

          <div className="flex w-full min-w-0 flex-wrap items-center justify-end gap-3 sm:w-auto">
            <div className="h-control-sm w-[75px] animate-pulse rounded-control border border-line-control bg-surface-soft" />
          </div>
        </div>
      </div>
    </section>
  );
};
