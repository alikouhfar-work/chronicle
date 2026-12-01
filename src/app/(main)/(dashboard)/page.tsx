import { PageShell } from '@/shared/ui/PageShell';
import { DashboardHero } from '@/modules/dashboard/components/DashboardHero';
import { DASHBOARD_HERO_COPY } from '@/modules/dashboard/constants';
import {
  TrendingMovieList,
  TrendingShowList,
  UpcomingEpisodeList,
  UpcomingMovieList,
} from '@/modules/dashboard';
import { UpNextEpisodesSection } from '@/modules/episode-season/components/upNext/UpNextEpisodesSection';

export const dynamic = 'force-dynamic';

const DashboardPage = async () => {
  return (
    // `ownsHeading`: the hero below renders the page's only `h1` inside its own
    // composition. The shell renders no title block here — see `DashboardHero`.
    <PageShell width="wide" title={DASHBOARD_HERO_COPY.heading} ownsHeading>
      <DashboardHero />
      <UpNextEpisodesSection />

      <section className="space-y-8 pt-4">
        <TrendingShowList />
        <TrendingMovieList />
      </section>

      <section className="border-t border-line pt-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <UpcomingEpisodeList />
          <UpcomingMovieList />
        </div>
      </section>
    </PageShell>
  );
};

export default DashboardPage;
