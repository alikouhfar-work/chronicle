import { LibraryShowStatusChangeButton } from '@/features/library/components/shows/LibraryShowStatusChangeButton';
import { LibraryMovieStatusChangeButton } from '@/features/library/components/movies/LibraryMovieStatusChangeButton';
import type { TrackingStatusSwitchProps } from '@/features/library/types/trackingStatusSwitch';
import { isShow } from '@/features/library/lib/isShow';

/**
 * The label and the state set.
 *
 * The states live on their own line at the panel's full width: four segments do
 * not fit in half a row, and a control that wrapped there read as a 2×2 form.
 * The label is the only thing above them now that show-wide writes moved into the
 * title's actions menu and season-wide writes onto the season header.
 */
export const TrackingStatusSwitch = ({ media }: TrackingStatusSwitchProps) => (
  <div className="w-full min-w-0 space-y-2">
    <p className="text-xs font-semibold text-ink-muted">Tracking Status</p>
    {isShow(media) ? (
      <LibraryShowStatusChangeButton showId={media.id} showStatus={media.tracking?.status} />
    ) : (
      <LibraryMovieStatusChangeButton movieId={media.id} movieStatus={media.tracking?.status} />
    )}
  </div>
);
