import Link from 'next/link';
import { IconStarFilled } from '@tabler/icons-react';
import { MediaPosterImage } from '@/shared/ui/MediaPosterImage';
import { PROFILE_STATUS_COPY } from '@/features/user/constants';
import type { ProfileLibraryCardProps } from '@/features/user/types/profileLibraryCard';

/**
 * A read-only poster tile, matched to the sheet.
 *
 * Four things the sheet specifies and the first pass got wrong:
 *
 *   - **The badges are 9px chips on the artwork**, each with a status dot, not
 *     11px words. A "completed" spelled out over a poster is a sentence; a dot
 *     plus "Completed" in a chip is a state.
 *   - **The status colour is the chip's text colour**, so completed reads green,
 *     watching reads accent and dropped reads red — the dot inherits it.
 *   - **The progress bar sits in a bottom scrim** with its own `n/m episodes`
 *     count under it, not a floating bar above a caption.
 *   - **The caption is two lines: title, then `year · type`.** The type is always
 *     spelled out because the tab can be filtered and the row must still say what
 *     the tile is.
 *
 * Nothing on a shared card is an action — the whole tile is one link — so the
 * artwork stays the largest thing in the frame and the caption sits below it
 * rather than as a scrim over it.
 */
export const ProfileLibraryCard = ({ item }: ProfileLibraryCardProps) => {
  const href = `/library/${item.mediaType === 'movie' ? 'movie' : 'tv'}/${item.tmdbId}`;
  const status = item.status ? PROFILE_STATUS_COPY[item.status] : null;
  const progress =
    item.totalEpisodes && item.totalEpisodes > 0
      ? Math.round(((item.watchedEpisodes ?? 0) / item.totalEpisodes) * 100)
      : null;

  return (
    <li className="group min-w-0">
      <Link href={href} aria-label={`View ${item.name}`} className="block">
        <div className="relative aspect-2/3 w-full overflow-hidden rounded-[12px] border border-line bg-surface-strong transition-colors duration-200 group-hover:border-line-strong">
          <MediaPosterImage
            title={item.name}
            path={item.posterPath}
            alt={item.name}
            size="w342"
            className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.035]"
          />

          <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-1.5 p-2">
            {status ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface-sunken/90 px-[7px] py-[3.5px] text-micro leading-none font-bold ${status.tone}`}
              >
                <span aria-hidden className="size-1 rounded-pill bg-current" />
                {status.label}
              </span>
            ) : (
              <span aria-hidden />
            )}
            {item.rating !== null && (
              <span
                className="inline-flex items-center gap-1 rounded-pill border border-line bg-surface-sunken/90 px-[7px] py-[3.5px] text-micro leading-none font-bold text-rating tabular-nums"
                aria-label={`Rated ${item.rating} of 5`}
              >
                <IconStarFilled size={9} aria-hidden />
                {item.rating}
              </span>
            )}
          </div>

          {progress !== null && (
            <div className="absolute inset-x-0 bottom-0 z-10 bg-linear-to-t from-surface-sunken to-transparent px-2 pt-[22px] pb-2">
              <div className="h-[3px] w-full overflow-hidden rounded-pill bg-on-accent/15">
                <div
                  className="h-full rounded-pill bg-accent-strong"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1 text-micro font-semibold text-ink-secondary tabular-nums">
                {item.watchedEpisodes ?? 0}/{item.totalEpisodes} episodes
              </p>
            </div>
          )}
        </div>

        <div className="min-w-0 pt-[9px]">
          <p className="line-clamp-2 text-xs leading-[1.35] font-bold text-ink transition-colors group-hover:text-accent-ink">
            {item.name}
          </p>
          <p className="mt-1 flex items-center gap-[5px] text-micro font-medium text-ink-muted">
            {item.year && <span className="tabular-nums">{item.year}</span>}
            {item.year && (
              <span aria-hidden className="text-ink-subtle">
                ·
              </span>
            )}
            <span>{item.mediaType === 'movie' ? 'Film' : 'Series'}</span>
          </p>
        </div>
      </Link>
    </li>
  );
};
