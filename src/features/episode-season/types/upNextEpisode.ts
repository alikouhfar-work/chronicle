import type { Season } from '@/features/episode-season';
import type { Episode } from '@/features/episode-season';
import type { TrackedShow } from '@/features/show';

export type UpNextEpisode = Episode & {
  season: Omit<Season, 'episodes'> & {
    show: Pick<TrackedShow, 'name' | 'tmdbId' | 'posterPath'>;
  };
};

export type MappedUpNextEpisode = {
  id: string;
  seasonNumber: number;
  episodeNumber: number;
  name: string;
  showId: string;
  showName: string;
  showTmdbId: number;
  overview: string;
  airDate: Date | null;
  posterPath: string | null;
};
