export type NotesRatingSummaryProps = {
  /** Movies and episodes carry a rating; shows do not. */
  canRate: boolean;
  mediaType: 'movie' | 'show' | 'episode';
  ratingTargetId: string | null;
  rating: number | null;
  showTracking: boolean;
  statusLabel: string | null;
  rewatchCount: number | null;
};
