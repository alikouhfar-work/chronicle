import type { CSSProperties } from 'react';
import { Skeleton } from '@/shared/ui/Skeleton';

/**
 * The Document settings page's box model, copied from a measurement of the
 * rendered page rather than read off its classes.
 *
 * Measured at 1440: an 86px head (13px eyebrow, the 35px title line box, a 23px
 * description at 8px), then a 76px masthead and four numbered rows of
 * 122 / 247 / 161 / 122 separated by hairlines, closing on a 13px footnote. The
 * head is the same height as every other route's, because the header's action is
 * sized to the title's line box rather than setting it. There is no back link:
 * the page is reached from the header's profile control.
 *
 * The page has three shapes, not two, and the skeleton tracks all of them:
 *
 *   - **1440+** — a 290px label column beside the control, masthead in one band.
 *   - **768–1023** — the same two columns at 220px. The split starts at `md`, not
 *     `lg`, so a tablet is not handed the phone layout.
 *   - **below 768** — columns stack, so a row is the *sum* of its label and
 *     control rather than the larger of the two, and the masthead's figures drop
 *     to a 2×2 grid, which is why it grows from 76 to 134.
 *
 * Three things a class-reading review gets wrong, each caught by measuring:
 *
 *   - **The rows are not cards.** There is no card border or padding: a row is
 *     `border-top` plus `22px 0`, and its two columns share the row's height. Four
 *     card-shaped stubs would draw eight borders the page does not have.
 *   - **The label column sets the row height at desktop.** Each row is 22 + the
 *     taller column + 22, and for every row here the control is the shorter one.
 *     Stubbing only the control predicts a page 200px short.
 *   - **The session row grows on tablet** (122 → 136) because the sign-out button
 *     sits in its own column beside copy that has wrapped to two lines.
 *
 * Heights are the settled ones so the skeleton holds the page still; interiors are
 * simplified to one block per text run so the loading state does not read as
 * busier than the page it precedes.
 */
const ProfileSettingsLoading = () => (
  <article
    id="profile-settings-skeleton"
    aria-busy="true"
    aria-label="Loading profile settings"
    className="animate-fade-in space-y-6 font-sans select-none md:space-y-8"
  >
    {/* Head: eyebrow, the title row (which also holds the action), description. */}
    <div>
      <Skeleton className="h-[13px] w-32 rounded-xs" />
      <div className="mt-2 flex h-7 items-center justify-between gap-3 sm:h-[35px] sm:gap-6">
        <Skeleton className="h-7 w-28 rounded-xs sm:h-[35px]" />
        <Skeleton className="h-7 w-10 rounded-control sm:h-[35px] sm:w-40" />
      </div>
      <Skeleton className="mt-2 h-[46px] w-full max-w-md rounded-xs sm:h-[23px]" />
    </div>

    <div>
      {/* Masthead: portrait + name/meta/portrait-action in two grid columns, figures
          below at 2×2 on the narrowest screens and in one row from 420. Measured with
          the portrait action mounted: 181px under 420 and 123 from `sm`; the 420–639
          step is 159 because the figures collapse from two rows to one (~22px). */}
      <div className="grid h-[181px] grid-cols-[auto_minmax(0,1fr)] content-start items-center gap-x-4 gap-y-3 overflow-hidden pb-5 min-[420px]:h-[159px] sm:flex sm:h-[123px] sm:flex-wrap">
        <Skeleton className="size-14 shrink-0 rounded-pill" />
        <div className="min-w-0">
          <Skeleton className="h-[25px] w-40 rounded-xs" />
          <Skeleton className="mt-1 h-[13px] w-56 rounded-xs" />
          <Skeleton className="mt-2 h-8 w-40 rounded-control" />
        </div>
        <div className="col-span-2 grid grid-cols-2 gap-x-5 gap-y-1.5 min-[420px]:grid-cols-4 sm:col-span-1 sm:flex sm:flex-wrap sm:items-center sm:gap-5">
          {[0, 1, 2, 3].map((figure) => (
            <Skeleton key={figure} className="h-4 w-16 rounded-xs" />
          ))}
        </div>
      </div>

      {/* Four numbered rows. Sizing the stub to the measured row height (rather
          than composing it from two column stubs) keeps it right at all three
          shapes, where stacking makes the row a sum instead of a maximum. */}
      {[
        { desktop: 122, tablet: 122, mobile: 244 },
        { desktop: 247, tablet: 247, mobile: 340 },
        { desktop: 161, tablet: 161, mobile: 236 },
        { desktop: 122, tablet: 136, mobile: 276 },
      ].map((row, index) => (
        <div
          key={index}
          className="box-border grid h-[var(--row-m)] gap-x-[34px] gap-y-4 overflow-hidden border-t border-line py-[22px] md:h-[var(--row-t)] md:grid-cols-[220px_minmax(0,1fr)] lg:h-[var(--row-d)] lg:grid-cols-[290px_minmax(0,1fr)]"
          style={
            {
              '--row-d': `${row.desktop}px`,
              '--row-t': `${row.tablet}px`,
              '--row-m': `${row.mobile}px`,
            } as CSSProperties
          }
        >
          <div className="min-w-0">
            <Skeleton className="h-[11px] w-8 rounded-xs" />
            <Skeleton className="mt-1.5 h-[18px] w-32 rounded-xs" />
            <Skeleton className="mt-[5px] h-[35px] w-full rounded-xs" />
          </div>
          <div className="min-w-0">
            <Skeleton className="h-full w-full rounded-xs" />
          </div>
        </div>
      ))}

      <div className="mt-5 border-t border-line pt-4">
        <Skeleton className="h-[13px] w-2/3 max-w-sm rounded-xs" />
      </div>
    </div>
  </article>
);

export default ProfileSettingsLoading;
