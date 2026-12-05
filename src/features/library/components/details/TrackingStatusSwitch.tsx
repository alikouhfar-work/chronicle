import { showStatusFilters } from '@/features/show';
import { movieStatusFilters } from '@/features/movie';
import { LibraryShowStatusChangeButton } from '@/features/library/components/shows/LibraryShowStatusChangeButton';
import { LibraryMovieStatusChangeButton } from '@/features/library/components/movies/LibraryMovieStatusChangeButton';
import type { TrackingStatusSwitchProps } from '@/features/library/types/trackingStatusSwitch';
import { isShow } from '@/features/library/lib/isShow';

export const TrackingStatusSwitch = ({ media }: TrackingStatusSwitchProps) => (
  <div className="w-full min-w-0 space-y-2 sm:w-auto">
    <p className="text-xs font-semibold text-ink-muted">Tracking Status</p>
    {isShow(media) ? (
      <div className="flex max-w-full min-w-0 flex-wrap gap-1 rounded-control border border-line bg-surface-raised/90 p-1 sm:rounded-pill">
        {showStatusFilters.map((statusFilter) => (
          <LibraryShowStatusChangeButton
            showId={media.id}
            key={statusFilter.key}
            statusFilter={statusFilter}
            showStatus={media.tracking?.status}
          />
        ))}
      </div>
    ) : (
      <div className="flex max-w-full min-w-0 flex-wrap gap-1 rounded-control border border-line bg-surface-raised/90 p-1 sm:rounded-pill">
        {movieStatusFilters.map((statusFilter) => (
          <LibraryMovieStatusChangeButton
            movieId={media.id}
            key={statusFilter.key}
            statusFilter={statusFilter}
            movieStatus={media.tracking?.status}
          />
        ))}
      </div>
    )}
  </div>
);
