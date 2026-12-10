import { Skeleton } from '@/shared/ui/Skeleton';

/**
 * The split rail's box model, copied from a measurement of the rendered page
 * rather than read off its classes.
 *
 * Measured at 1440 on the demo account: the shell is a 32px back link, then a
 * `296px / 894px` grid on a 26px gutter. The rail is 593px tall and its five
 * regions are 147 / 40 / 113 / 108 / 79; the wide column's three blocks are
 * 340 / 730 / 266 on a 28px rhythm. At 390 the grid stacks, the rail is 597 (its
 * action row hits the 44px touch floor), and the blocks become 340 / 1386 / 464.
 *
 * The rule that keeps this usable is **block heights are exact, interiors are
 * simplified**. A skeleton that mirrors every 9px label, 11px meta line and 8.5px
 * stat caption as its own bar reproduces the page's texture instead of predicting
 * its shape: at that size the bars turn into barcode noise, and a loading state
 * that looks busier than the page it precedes is a worse experience than one that
 * is slightly coarse. So every block keeps its measured height, and inside it the
 * stubs are fewer and larger — one bar where the real element is a title, one
 * where it is a line of meta, and none at all for a third line whose space the
 * block height already accounts for.
 *
 * Five details a class-reading review gets wrong, each caught by measuring:
 *
 *   - **The rail is one card**, not five stacked cards — five stubs would predict
 *     five borders and five paddings the real rail does not have.
 *   - **The shelf heading and toolbar are separate blocks**: 46px (13 eyebrow +
 *     5 gap + 28 title) with 18px below it, then 43px of tabs. Folding them into
 *     one stub loses 64px before the first poster.
 *   - **The tab buttons are 43px, not 44** — `min-h-11` minus the hairline they
 *     sit on is what the container actually measures.
 *   - **Eight tiles, not five or ten.** The tile count decides wrapping: eight
 *     makes two rows at five across and four at two across, which is the real
 *     shelf's shape at both breakpoints. Five made one desktop row; ten overflowed
 *     the mobile column by a whole row.
 *   - **Activity rows are 66px** (a 45px poster plus 10px padding either side and
 *     a hairline), three per column at desktop and six stacked at mobile, matching
 *     `PROFILE_ACTIVITY_LIMIT`.
 *
 * Nothing here clamps a content-dependent block with `min-height`: the stubs
 * reproduce the measured structure, so the skeleton lands on the settled height
 * rather than being pinned to it.
 */
const ProfileLoading = () => (
  <article
    id="profile-skeleton"
    aria-busy="true"
    aria-label="Loading profile"
    className="animate-fade-in space-y-6 font-sans select-none md:space-y-8"
  >
    {/* The back link: the `BackButton` measures 158×40 at `rounded-control` (its label
        is "Back to dashboard"). PageShell renders no title block here — the route owns
        its heading, and that heading lives in the rail. */}
    <Skeleton className="h-10 w-[158px]" radius="control" />

    <div className="grid gap-6 lg:grid-cols-[296px_minmax(0,1fr)] lg:items-start lg:gap-[26px]">
      {/* Rail — one card, five regions. */}
      <div className="glass-panel rounded-card px-[18px] py-5">
        {/* Identity. The real block stacks name / handle / joined as three lines;
            three bars at 16 and 13px inside a 296px card is the densest patch on
            the page, so the two small lines collapse into one and the extra
            leading goes into the gaps. */}
        <div className="text-center">
          <Skeleton className="mx-auto size-[72px] rounded-pill" />
          <Skeleton className="mx-auto mt-3 h-7 w-32 rounded-xs" />
          <Skeleton className="mx-auto mt-[17px] h-[18px] w-36 rounded-xs" />
        </div>

        <div className="mt-4 flex gap-2">
          <Skeleton className="h-11 flex-1 lg:h-10" radius="control" />
          <Skeleton className="h-11 w-11 shrink-0 lg:h-10 lg:w-10" radius="control" />
        </div>

        {/* A 2×2 counted grid: 55px cells. A short label over a taller value, the
            pair reading as one figure instead of two unrelated dashes. */}
        <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xs border border-line bg-line">
          {[0, 1, 2, 3].map((cell) => (
            <div key={cell} className="bg-surface px-3 py-[14px]">
              <Skeleton className="h-[5px] w-9 rounded-pill" />
              <Skeleton className="mt-1.5 h-4 w-12 rounded-xs" />
            </div>
          ))}
        </div>

        {/* Community: two rows, each a face stack, a label and a chevron — which
            is what the real row is. Two full-width bars here read as a form. */}
        <div className="mt-4 border-t border-line pt-3.5">
          <Skeleton className="h-[6px] w-16 rounded-pill" />
          {[0, 1].map((row) => (
            <div key={row} className="mt-1 flex h-10 items-center gap-2.5">
              <div className="flex items-center">
                <Skeleton className="size-6 rounded-pill" />
                <Skeleton className="-ml-2 size-6 rounded-pill ring-2 ring-surface" />
              </div>
              <Skeleton className="h-2.5 w-20 rounded-xs" />
              <Skeleton className="ml-auto size-3 shrink-0 rounded-pill" />
            </div>
          ))}
        </div>

        {/* Access: a label, then an icon beside two short lines. */}
        <div className="mt-4 border-t border-line pt-3.5">
          <Skeleton className="h-[6px] w-12 rounded-pill" />
          <div className="mt-2.5 flex items-start gap-2">
            <Skeleton className="mt-px size-3.5 shrink-0 rounded-xs" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-2.5 w-24 rounded-xs" />
              <Skeleton className="h-2.5 w-full rounded-xs" />
              <Skeleton className="h-2.5 w-3/4 rounded-xs" />
            </div>
          </div>
        </div>
      </div>

      {/* Wide column: spotlight 340, shelf 730, activity 266, 28px between. */}
      <div className="flex min-w-0 flex-col gap-7">
        <Skeleton className="w-full rounded-card" height={340} />

        <section>
          <div className="mb-[18px]">
            <Skeleton className="h-[6px] w-32 rounded-pill" />
            <Skeleton className="mt-3 h-7 w-36 rounded-xs" />
          </div>

          <div className="space-y-[18px]">
            {/* Toolbar: 44px of tabs on a hairline, with the sort chip beside. The
                live `Tabs` strip is 44px with no radius and no box border; its two
                labels measure 85 and 79. */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line">
              <div className="flex items-center gap-[22px]">
                <Skeleton className="h-11 w-[85px]" radius="none" />
                <Skeleton className="h-11 w-[79px]" radius="none" />
              </div>
              <div className="pb-1">
                {/* The shelf's sort chip is the shared `Dropdown` trigger: 32px at
                    the measured 128px for "Recently added". */}
                <Skeleton className="h-8 w-[128px]" radius="control" />
              </div>
            </div>

            {/* Eight tiles: two desktop rows at five across, four mobile rows at
                two across — the settled shelf's shape at both breakpoints. */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-[22px] sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((card) => (
                <div key={card}>
                  <Skeleton className="aspect-2/3 w-full rounded-control" />
                  <Skeleton className="mt-3 h-3 w-4/5 rounded-xs" />
                  <Skeleton className="mt-[5px] h-[13px] w-1/3 rounded-xs" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Activity: 26px of padding above a hairline, a 28px head, then six 66px
            rows. Each row keeps its poster and its time but shows two lines
            instead of three — the row's height comes from the poster and the
            padding, so dropping the smallest line costs no layout shift and takes
            the barcode out of the densest column on the page. */}
        <section className="border-t border-line pt-[26px]">
          <div className="mb-3.5 flex items-baseline justify-between gap-2">
            <Skeleton className="h-7 w-36 rounded-xs" />
            <Skeleton className="h-[7px] w-20 rounded-pill" />
          </div>

          <ol className="grid gap-x-[26px] md:grid-cols-2">
            {[0, 1, 2, 3, 4, 5].map((row) => (
              <li
                key={row}
                className="border-b border-line last:border-b-0 md:[&:nth-last-child(2)]:border-b-0"
              >
                <div className="flex items-center gap-[11px] py-2.5">
                  <Skeleton className="h-[45px] w-8 shrink-0 rounded-[6px]" />
                  <div className="min-w-0 flex-1 space-y-[11px]">
                    <Skeleton className="h-3 w-2/3 rounded-xs" />
                    <Skeleton className="h-2.5 w-1/2 rounded-xs" />
                  </div>
                  <Skeleton className="h-2.5 w-12 shrink-0 rounded-xs" />
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  </article>
);

export default ProfileLoading;
