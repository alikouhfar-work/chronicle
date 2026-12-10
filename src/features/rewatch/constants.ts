import type { WatchActionModalProps } from '@/features/rewatch/types/watchActionModal';

/** Dialog heading per media type. */
export const HEADINGS: Record<WatchActionModalProps['mediaType'], string> = {
  episode: 'Episode Options',
  season: 'Season Options',
  show: 'Show Options',
  movie: 'Movie Options',
};

/** Noun the action buttons use for the media type. */
export const NOUNS: Record<WatchActionModalProps['mediaType'], string> = {
  episode: 'episode',
  season: 'season',
  show: 'show',
  movie: 'movie',
};
