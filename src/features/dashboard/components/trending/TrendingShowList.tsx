import { IconDeviceTv } from '@tabler/icons-react';
import { TrendingMediaSection } from '@/features/dashboard/components/trending/TrendingMediaSection';
import type { TrendingShow } from '@/features/show';
import { getTrendingShows } from '@/features/show/server';

export const TrendingShowList = async () => {
  const trendingShows = await getTrendingShows();

  return (
    <TrendingMediaSection<TrendingShow>
      icon={IconDeviceTv}
      title="Trending TV Shows"
      trendingMedia={trendingShows}
      subtitle="Popular series everyone is watching right now."
    />
  );
};
