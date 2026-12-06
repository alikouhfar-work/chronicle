import Image from 'next/image';
import { clsx } from 'clsx';
import { getPosterPlaceholderColor, getTmdbImageUrl } from '@/infra/tmdb/images';
import type { MediaPosterImageProps } from '@/shared/types/mediaPosterImage';

export const MediaPosterImage = ({
  title,
  path,
  alt,
  size = 'w500',
  sizes = '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw',
  className,
  placeholderClassName,
  unoptimized,
}: MediaPosterImageProps) => {
  const src = getTmdbImageUrl(path, 'backdrop', size);

  return (
    <>
      <div
        aria-hidden="true"
        className={clsx(
          'absolute inset-0 bg-linear-to-br',
          getPosterPlaceholderColor(title),
          placeholderClassName,
        )}
      />
      {src && (
        <Image
          fill
          alt={alt}
          src={src}
          sizes={sizes}
          className={className}
          unoptimized={unoptimized}
        />
      )}
    </>
  );
};
