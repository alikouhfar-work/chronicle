import { DASHBOARD_HERO_COPY } from '@/features/dashboard/constants';
import type { DashboardHeroIntroProps } from '@/features/dashboard/types/dashboardHero';

/**
 * The hero's voice: eyebrow, the page's only `h1`, and a standfirst.
 *
 * The `h1` lives here, not in `PageShell` — that is the whole reason the shell
 * grew an `ownsHeading` escape. The shell's title block sat above the band as one
 * more stacked block; a hero reads as a hero because the headline is *inside* the
 * image, over the artwork, with the figures below it on the same surface.
 *
 * Deliberately absent: a second paragraph restating the same promise. The
 * standfirst does the one job — tell a newcomer what the shelf is for — and the
 * figures underneath do the rest.
 */
export const DashboardHeroIntro = ({ stats }: DashboardHeroIntroProps) => (
  <div className="max-w-2xl space-y-4">
    <p className="flex items-center gap-2 text-micro font-semibold tracking-label text-accent-ink uppercase">
      <span aria-hidden className="h-1 w-1 rounded-pill bg-accent-strong" />
      {DASHBOARD_HERO_COPY.eyebrow}
    </p>

    <h1 className="font-display text-4xl leading-[1.05] font-extrabold tracking-display text-ink text-balance sm:text-5xl lg:text-6xl">
      {DASHBOARD_HERO_COPY.heading}
    </h1>

    <p className="max-w-xl text-sm leading-body text-ink-secondary sm:text-base">
      {DASHBOARD_HERO_COPY.standfirst}
    </p>

    {stats.isEmpty ? null : (
      <p className="text-micro font-medium tracking-wide text-ink-subtle uppercase">
        {stats.showsTracked} series · {stats.moviesTracked} films · {stats.episodesWatched} episodes
        watched
      </p>
    )}
  </div>
);
