import Link from 'next/link';
import { IconStar } from '@tabler/icons-react';
import { MediaPosterImage } from '@/shared/ui/MediaPosterImage';
import type { ProfileLibraryCardProps } from '@/modules/user/types/profileLibraryCard';

const statusLabel = (status: string): string => status.replaceAll('_', ' ').toLowerCase();

/**
 * A read-only poster tile. Nothing on a shared card is an action — the whole
 * tile is one link — so the artwork stays the largest thing in the frame and the
 * caption sits *below* it rather than as a scrim over the poster. Titles were
 * previously unreadable over bright artwork; a caption strip cannot be.
 *
 * Badges that do sit over the poster keep a near-opaque plate: the pixel behind
 * them is arbitrary artwork, so no theme surface can promise contrast there.
 */
export const ProfileLibraryCard = ({ item }: ProfileLibraryCardProps) => {
  const href = `/library/${item.mediaType === 'movie' ? 'movie' : 'tv'}/${item.tmdbId}`;
  const progress =
    item.totalEpisodes && item.totalEpisodes > 0
      ? Math.round(((item.watchedEpisodes ?? 0) / item.totalEpisodes) * 100)
      : null;

  return (
    <li className="group min-w-0">
      <Link href={href} aria-label={`View ${item.name}`} className="block rounded-card">
        <div className="relative aspect-2/3 w-full overflow-hidden rounded-card border border-line bg-surface-strong transition-colors duration-200 group-hover:border-line-strong">
          <MediaPosterImage
            title={item.name}
            path={item.posterPath}
            alt={item.name}
            size="w342"
            className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.04]"
          />

          <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-1.5 p-2">
            {item.status ? (
              <span className="rounded-pill border border-line bg-surface-sunken/90 px-2 py-0.5 text-micro font-semibold text-ink-secondary">
                {statusLabel(item.status)}
              </span>
            ) : (
              <span aria-hidden />
            )}
            {item.rating !== null && (
              <span
                className="flex items-center gap-1 rounded-pill border border-line bg-surface-sunken/90 px-1.5 py-0.5 text-micro font-bold text-rating tabular-nums"
                aria-label={`Rated ${item.rating} of 5`}
              >
                <IconStar size={9} className="fill-rating text-rating" aria-hidden />
                {item.rating}
              </span>
            )}
          </div>

          {progress !== null && (
            <div className="absolute inset-x-0 bottom-0 z-10 space-y-1 bg-linear-to-t from-canvas to-transparent px-2 pt-6 pb-2">
              <div className="h-1 w-full overflow-hidden rounded-pill bg-surface-soft">
                <div
                  className="h-full rounded-pill bg-accent-strong"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-micro font-medium text-ink-secondary tabular-nums">
                {item.watchedEpisodes ?? 0}/{item.totalEpisodes} episodes
              </p>
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-1 pt-2.5">
          <p className="line-clamp-2 text-xs leading-snug font-bold text-ink transition-colors group-hover:text-accent-ink">
            {item.name}
          </p>
          <p className="flex items-center gap-1.5 text-micro text-ink-muted">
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
