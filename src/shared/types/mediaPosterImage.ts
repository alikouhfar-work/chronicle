export type MediaPosterImageProps = {
  title: string;
  path?: string | null;
  alt: string;
  size?: 'w185' | 'w300' | 'w342' | 'w500' | 'w780' | 'w1280';
  sizes?: string;
  className?: string;
  placeholderClassName?: string;
  /**
   * Skip Next's image optimizer and fetch the CDN URL directly.
   *
   * The optimizer proxies the fetch on the SERVER, which means a client that can
   * reach the CDN can still be served a 400 when the server cannot — the case for a
   * local dev machine in Iran hitting a deployment elsewhere. Worth it for small
   * thumbnails, where optimisation saves little; never for full-size posters, where
   * it is the difference between a 30KB and a 400KB transfer.
   */
  unoptimized?: boolean;
};
