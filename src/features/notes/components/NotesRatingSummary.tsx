import { IconDeviceTv } from '@tabler/icons-react';
import { RatingControl } from '@/features/notes/components/RatingControl';
import type { NotesRatingSummaryProps } from '@/features/notes/types/notesRatingSummary';

/** Rating plus the show-only tracking facts, above the note list. */
export const NotesRatingSummary = ({
  canRate,
  mediaType,
  ratingTargetId,
  rating,
  showTracking,
  statusLabel,
  rewatchCount,
}: NotesRatingSummaryProps) => (
  <div className="space-y-4 border-b border-line pb-4">
    <h4 className="flex items-center gap-2 text-xs font-bold tracking-tight text-accent-ink uppercase">
      <IconDeviceTv size={14} className="text-accent-ink" />
      <span>Your Rating &amp; Notes</span>
    </h4>

    {canRate && ratingTargetId && (
      <RatingControl
        mediaType={mediaType === 'movie' ? 'movie' : 'episode'}
        targetId={ratingTargetId}
        value={rating}
        label="Your rating"
      />
    )}

    {showTracking && (
      <dl className="grid grid-cols-2 gap-2.5">
        <div className="rounded-card border border-line bg-surface-soft p-3">
          <dt className="text-micro font-semibold tracking-wider text-ink-muted uppercase">
            Tracking
          </dt>
          <dd className="mt-1 text-xs font-bold text-ink-secondary">
            {statusLabel ?? 'Not tracked'}
          </dd>
        </div>
        <div className="rounded-card border border-line bg-surface-soft p-3">
          <dt className="text-micro font-semibold tracking-wider text-ink-muted uppercase">
            Rewatches
          </dt>
          <dd className="mt-1 text-xs font-bold text-ink-secondary">{rewatchCount ?? 0}</dd>
        </div>
      </dl>
    )}
  </div>
);
