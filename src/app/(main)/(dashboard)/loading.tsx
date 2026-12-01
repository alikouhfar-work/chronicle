import { UpNextEpisodesSectionSkeleton } from '@/modules/episode-season';
import { DashboardHeroSkeleton } from '@/modules/dashboard/components/DashboardHeroSkeleton';
import { UpcomingMediaSectionSkeleton } from '@/modules/dashboard/components/upcoming/UpcomingMediaSectionSkeleton';
import { TrendingMediaSectionSkeleton } from '@/modules/dashboard/components/trending/TrendingMediaSectionSkeleton';

const DashboardPageLoading = () => {
  return (
    <article className="animate-fade-in space-y-10 font-sans">
      <DashboardHeroSkeleton />
      <UpNextEpisodesSectionSkeleton />

      <section className="space-y-8 pt-4">
        <TrendingMediaSectionSkeleton />
        <TrendingMediaSectionSkeleton />
      </section>

      <section className="pt-8 font-sans">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
          <UpcomingMediaSectionSkeleton />
          <UpcomingMediaSectionSkeleton />
        </div>
      </section>
    </article>
  );
};

export default DashboardPageLoading;
