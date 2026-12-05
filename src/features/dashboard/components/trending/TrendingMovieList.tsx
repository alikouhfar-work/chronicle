import { IconMovie } from '@tabler/icons-react';
import { TrendingMediaSection } from '@/features/dashboard/components/trending/TrendingMediaSection';
import type { TrendingMovie } from '@/features/movie';
import { getTrendingMovies } from '@/features/movie/server';

export const TrendingMovieList = async () => {
  const trendingMovies = await getTrendingMovies();

  return (
    <TrendingMediaSection<TrendingMovie>
      icon={IconMovie}
      trendingMedia={trendingMovies}
      title="Trending Movies"
      subtitle="Blockbusters and celebrated films making waves."
    />
  );
};
