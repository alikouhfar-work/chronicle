import Link from 'next/link';
import { IconStar } from '@tabler/icons-react';
import { MediaPosterImage } from '@/shared/ui/MediaPosterImage';
import type { ProfileLibraryCardProps } from '@/modules/user/types/profileLibraryCard';

/** A read-only poster tile. Nothing on a friend's card is an action. */
export const ProfileLibraryCard = ({ item }: ProfileLibraryCardProps) => {
  const href = `/library/${item.mediaType === 'movie' ? 'movie' : 'tv'}/${item.tmdbId}`;
  const progress =
    item.totalEpisodes && item.totalEpisodes > 0
      ? Math.round(((item.watchedEpisodes ?? 0) / item.totalEpisodes) * 100)
      : null;

  return (
    <li className="group glass-card relative aspect-2/3 w-full overflow-hidden rounded-card border border-line shadow-xl transition-all duration-300 select-none hover:-translate-y-1 hover:border-line-strong">
      <Link href={href} aria-label={`View ${item.name}`} className="relative block h-full w-full">
        <MediaPosterImage title={item.name} path={item.posterPath} alt={item.name} size="w342" />
        <div className="absolute inset-0 bg-linear-to-t from-canvas via-canvas/60 to-canvas/10" />

        <div className="absolute inset-0 z-10 flex flex-col justify-between p-3">
          <div className="flex items-start justify-between gap-1.5">
            {item.status && (
              <span className="apple-badge border border-line bg-black/60 text-micro text-ink-secondary backdrop-blur-md">
                {item.status.replaceAll('_', ' ').toLowerCase()}
              </span>
            )}
            {item.rating !== null && (
              <span className="flex items-center gap-1 rounded-pill border border-line bg-black/60 px-1.5 py-0.5 text-micro font-bold text-rating backdrop-blur-md">
                <IconStar size={9} className="fill-rating text-rating" />
                {item.rating}
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-baseline gap-1.5">
              {item.year && (
                <span className="text-micro font-semibold text-accent-ink">{item.year}</span>
              )}
            </div>
            <p className="line-clamp-2 text-xs leading-snug font-bold text-ink">{item.name}</p>

            {progress !== null && (
              <div className="space-y-1">
                <div className="h-1 w-full overflow-hidden rounded-pill bg-surface-strong">
                  <div
                    className="h-full rounded-pill bg-accent-strong"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-micro text-ink-subtle">
                  {item.watchedEpisodes ?? 0}/{item.totalEpisodes} episodes
                </p>
              </div>
            )}
          </div>
        </div>
      </Link>
    </li>
  );
};
