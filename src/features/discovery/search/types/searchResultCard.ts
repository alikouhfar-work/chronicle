import type { MediaType } from '@/shared/types/media';
import type { GenreRaw } from '@/features/discovery/genre';

export type SearchResultCardProps = {
  id: number;
  name: string;
  /** TMDB posters are optional: a title can exist without artwork. */
  posterPath: string | null;
  mediaType: MediaType;
  year: string;
  rating: number;
  originalLanguage?: string;
  countries?: string | null;
  genres: GenreRaw[];
  overview?: string;
  isTracked: boolean;
};
