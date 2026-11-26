import { PageShell } from '@/shared/ui/PageShell';
import { DashboardHeader } from '@/modules/dashboard/components/DashboardHeader';
import { DASHBOARD_PAGE_COPY } from '@/modules/dashboard/constants';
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
    <PageShell
      variant="hero"
      width="wide"
      eyebrow={DASHBOARD_PAGE_COPY.eyebrow}
      title={DASHBOARD_PAGE_COPY.title}
      description={DASHBOARD_PAGE_COPY.description}
    >
      <DashboardHeader />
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
