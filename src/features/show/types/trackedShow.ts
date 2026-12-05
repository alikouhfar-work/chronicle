import type { ShowTracking } from '@/features/show/types/showTracking';
import type { Season } from '@/features/episode-season';
import type { Genre } from '@/features/discovery';

export type TrackedShow = {
  id: string;
  tmdbId: number;
  name: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  firstAirDate: Date | null;
  lastAirDate: Date | null;
  lastSyncedAt: Date;
  status: string;
  tagline?: string | null;
  numberOfSeasons: number;
  numberOfEpisodes: number;
  inProduction: boolean;
  rewatchCount: number;
  seasons: Season[];
  genres: Genre[];
  tracking: ShowTracking | null;
};
