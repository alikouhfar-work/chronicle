import { MediaPosterImage } from '@/shared/ui/MediaPosterImage';
import { getMonogram } from '@/shared/lib/monogram';
import { getGradientForTitle } from '@/shared/lib/getGradientForTitle';
import type { NotePosterProps } from '@/features/notes/types/notePoster';

/**
 * The artwork beside a note.
 *
 * Always 2:3. A squashed poster is worse than no poster, which is the same rule the
 * command palette settled on — the plate keeps the ratio and the artwork is cropped
 * to fill it.
 *
 * The monogram underneath is not a fallback for a missing image, it is the normal
 * state for anyone whose network blocks the TMDB CDN: `MediaPosterImage` paints the
 * gradient and monogram first and the photograph on top when it arrives, so a
 * blocked CDN degrades to a legible plate instead of an empty rectangle.
 */
export const NotePoster = ({ title, posterPath, size }: NotePosterProps) => (
  <div
    className={`relative shrink-0 overflow-hidden rounded-xs bg-surface-strong aspect-2/3 ${
      size === 'sm' ? 'w-10' : 'w-10 sm:w-13'
    }`}
  >
    <MediaPosterImage
      title={title}
      path={posterPath}
      alt={title}
      size="w185"
      sizes="52px"
      unoptimized
      className="size-full object-cover"
    />
    {!posterPath && (
      <span
        aria-hidden
        className={`absolute inset-0 grid place-items-center bg-linear-to-br font-bold text-ink/90 ${
          getGradientForTitle(title)
        } ${size === 'sm' ? 'text-micro' : 'text-xs'}`}
      >
        {getMonogram(title)}
      </span>
    )}
  </div>
);
