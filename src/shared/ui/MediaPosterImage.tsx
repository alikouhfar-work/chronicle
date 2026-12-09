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
}: MediaPosterImageProps) => {
  const src = getTmdbImageUrl(path, 'poster', size);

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
          /**
           * Always bypass Next's optimizer. Two reasons, both measured:
           *
           *  - The optimizer proxies the fetch on the SERVER, so a client that can
           *    reach the proxy can still be served a failure when the server cannot.
           *  - Next aborts the upstream fetch at a hardcoded 7000ms
           *    (`server/image-optimizer.js`), and the configured proxy's cold-cache
           *    responses regularly exceed that: measured **504 at 7.01s for four of
           *    eleven** w500 posters that curl fetched from the proxy in 0.4s. The
           *    browser reported each as `net::ERR_FAILED`.
           *
           * The proxy already serves the size this component asks for (`w185`…`w1280`),
           * so there is nothing left for the optimizer to save.
           */
          unoptimized
        />
      )}
    </>
  );
};
