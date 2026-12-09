import { LibraryShowStatusChangeButton } from '@/features/library/components/shows/LibraryShowStatusChangeButton';
import { LibraryMovieStatusChangeButton } from '@/features/library/components/movies/LibraryMovieStatusChangeButton';
import type { TrackingStatusSwitchProps } from '@/features/library/types/trackingStatusSwitch';
import { isShow } from '@/features/library/lib/isShow';

/**
 * The label row, the watch group, and the state set.
 *
 * The states live on their own line and take the panel's full width: four
 * segments do not fit beside a poster and two watch buttons, and a control that
 * wrapped in half the row read as a 2×2 form. The watch group shares the label
 * row above it, which is also where the two derived states come from.
 */
export const TrackingStatusSwitch = ({ media, action }: TrackingStatusSwitchProps) => (
  <div className="w-full min-w-0 space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <p className="text-xs font-semibold text-ink-muted">Tracking Status</p>
      {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
    </div>
    {isShow(media) ? (
      <LibraryShowStatusChangeButton showId={media.id} showStatus={media.tracking?.status} />
    ) : (
      <LibraryMovieStatusChangeButton movieId={media.id} movieStatus={media.tracking?.status} />
    )}
  </div>
);
