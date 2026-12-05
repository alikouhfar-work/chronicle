import type { MediaSortFilter } from '@/features/media';

export const movieSortMap = {
  title: 'name',
  recent: 'createdAt',
  year: 'releaseDate',
} satisfies Record<MediaSortFilter, string>;
