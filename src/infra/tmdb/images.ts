import { publicEnv } from '@/shared/lib/publicEnv';
import { getGradientForTitle } from '@/shared/lib/getGradientForTitle';
import type { TmdbImageSize, TmdbImageType } from '@/infra/tmdb/types';

// Base URL comes from `publicEnv`, which owns the NEXT_PUBLIC_* fallback chain
// (this module is imported by Client Components — see shared/lib/publicEnv).
const resolveImageBaseUrl = (): string => publicEnv.tmdbImageBaseUrl;

export const getTmdbImageUrl = (
  path: string | null | undefined,
  type: TmdbImageType = 'poster',
  size?: TmdbImageSize,
): string | null => {
  if (!path) return null;
  const defaultSize = type === 'poster' ? 'w500' : type === 'backdrop' ? 'w1280' : 'w185';
  const selectedSize = size ?? defaultSize;
  try {
    const cdnUrl = `${resolveImageBaseUrl()}/${selectedSize}${path}`;
    /**
     * Route through a public image proxy when one is configured.
     *
     * `image.tmdb.org` is blocked at the network level in Iran, and no amount of
     * client-side error handling can fetch from a host the route cannot reach — the
     * poster simply never loads and the console fills with `ERR_CONNECTION_REFUSED`.
     * The proxy is a host that ASKS the CDN on our behalf, so the artwork survives a
     * blocked CDN. Verified from this machine: direct CDN fails in 50ms, the proxy
     * returns the same 185x278 JPEG in 700ms.
     *
     * Only the path travels, never a token: `NEXT_PUBLIC_*` values are inlined into
     * the client bundle, so nothing secret may be involved in building this URL.
     */
    const proxy = publicEnv.tmdbImageProxyUrl;
    if (!proxy) return cdnUrl;
    return `${proxy}/?url=${encodeURIComponent(cdnUrl.replace(/^https?:\/\//, ''))}`;
  } catch {
    return null;
  }
};

export const getPosterPlaceholderColor = (title: string): string => {
  const safeTitle = typeof title === 'string' && title ? title : 'untitled';
  return getGradientForTitle(safeTitle) ?? 'from-zinc-800 to-zinc-900';
};
