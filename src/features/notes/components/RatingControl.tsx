'use client';

import { useEffect, useState } from 'react';
import { IconLoader2, IconStar } from '@tabler/icons-react';
import { setMediaRating } from '@/features/media';
import { RATING_STARS } from '@/features/notes/constants';
import type { RatingControlProps } from '@/features/notes/types/ratingControl';
import { toastError } from '@/shared/lib/toast';
import { IconButton } from '@/shared/ui/IconButton';

/**
 * Rating lives on its own: clicking a star writes the tracking rating and
 * never creates, edits, or deletes a note. Shows have no rating — episode and
 * film only (decision D1) — so the callers label the scope explicitly.
 */
export const RatingControl = ({ mediaType, targetId, value, label }: RatingControlProps) => {
  const [rating, setRating] = useState<number | null>(value);
  const [saving, setSaving] = useState(false);

  // The write revalidates the page, so the control follows its prop once the
  // server sends it. The scoped disable is deliberate:
  // `react-hooks/set-state-in-effect` wants a render-phase derivation, which
  // cannot express "adopt a prop that arrives later" without remounting or
  // losing the optimistic value mid-save.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setRating(value), [value]);

  const apply = async (next: number | null) => {
    if (saving) return;

    const previous = rating;
    setRating(next);
    setSaving(true);

    const result = await setMediaRating({ mediaType, id: targetId, rating: next });
    setSaving(false);

    if (!result.success) {
      setRating(previous);
      toastError(result.error, 'Couldn’t save your rating.');
    }
  };

  const stars = (
    <div
      className="flex w-fit items-center gap-1.5 rounded-pill border border-line bg-surface-raised p-1.5"
      role="group"
      aria-label={label}
      aria-busy={saving || undefined}
    >
      {RATING_STARS.map((star) => {
        const filled = rating !== null && star <= rating;
        return (
          <IconButton
            key={star}
            type="button"
            disabled={saving}
            aria-label={
              filled && rating === star ? `Clear rating (${star} of 5)` : `Rate ${star} of 5`
            }
            aria-pressed={filled}
            onClick={() => void apply(rating === star ? null : star)}
            variant="ghost"
            tone="neutral"
            size="sm"
            className="transition-transform hover:scale-110 motion-reduce:transition-none motion-reduce:hover:scale-100"
            icon={
              <IconStar
                aria-hidden
                size={18}
                className={
                  filled ? 'fill-rating text-rating' : 'text-ink-disabled hover:text-ink-subtle'
                }
              />
            }
          />
        );
      })}
      {saving && (
        <IconLoader2
          size={13}
          aria-hidden
          className="ml-1 animate-spin text-accent-ink motion-reduce:animate-none"
        />
      )}
    </div>
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-micro font-semibold tracking-wider text-ink-muted uppercase">
          {label}
        </span>
        <span className="text-micro font-bold text-rating">
          {rating ? `${rating} / 5` : 'Not rated'}
        </span>
      </div>

      {stars}
    </div>
  );
};
