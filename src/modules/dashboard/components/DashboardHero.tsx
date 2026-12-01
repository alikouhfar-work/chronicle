import { getTrackedShows } from '@/modules/show/services/getTrackedShows';
import { getTrackedMovies } from '@/modules/movie/services/getTrackedMovies';
import { computeWatchStats } from '@/modules/dashboard/lib/watchStats';
import { pickHeroCurtain } from '@/modules/dashboard/lib/heroCurtain';
import { DASHBOARD_HERO_COPY } from '@/modules/dashboard/constants';
import { DashboardHeroShell } from '@/modules/dashboard/components/DashboardHeroShell';
import { DashboardHeroEmpty } from '@/modules/dashboard/components/DashboardHeroEmpty';

/**
 * The dashboard's hero — the whole opening of the screen, and the page's `h1`.
 *
 * It is not a `PageShell` header with a card under it. The dashboard is the one
 * route whose opening is a composition: artwork, headline and figures on one
 * surface. `PageShell` therefore renders with `ownsHeading`, which stops it
 * printing a title block above this and inverts its guard so a body that renders
 * no `h1` fails loudly instead of shipping a heading-less page.
 *
 * One aggregation and one curtain pick, both pure, both passed down. No child
 * re-walks the show tree to derive a figure the hero already holds.
 */
export const DashboardHero = async () => {
  const [trackedShows, trackedMovies] = await Promise.all([getTrackedShows(), getTrackedMovies()]);
  const stats = computeWatchStats(trackedShows, trackedMovies);

  if (stats.isEmpty) {
    return (
      <DashboardHeroEmpty
        title={DASHBOARD_HERO_COPY.empty.title}
        description={DASHBOARD_HERO_COPY.empty.description}
        actionLabel={DASHBOARD_HERO_COPY.empty.action}
        heading={DASHBOARD_HERO_COPY.heading}
      />
    );
  }

  return <DashboardHeroShell stats={stats} curtain={pickHeroCurtain(trackedShows, trackedMovies)} />;
};
