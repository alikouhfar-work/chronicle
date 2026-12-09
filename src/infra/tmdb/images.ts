import { publicEnv } from '@/shared/lib/publicEnv';
import { getGradientForTitle } from '@/shared/lib/getGradientForTitle';
import { buildTmdbImageSrc, isTmdbImageSegmentSize } from '@/shared/lib/tmdbImagePath';
import type { TmdbImageSize, TmdbImageType } from '@/infra/tmdb/types';

// Base URL comes from `publicEnv`, which owns the NEXT_PUBLIC_* fallback chain
// (this module is imported by Client Components — see shared/lib/publicEnv).
const resolveImageBaseUrl = (): string => publicEnv.tmdbImageBaseUrl;

/**
 * The URL an `<img>` renders for a TMDB path.
 *
 * Three hosts are in play, and only one of them may ever reach the browser:
 *
 *  - `image.tmdb.org` is blocked at the network level in Iran. A direct URL does not
 *    load, full stop.
 *  - A third-party image proxy (`NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL`) can reach the CDN,
 *    but the browser's request to it is **not reliable on the same network**: measured
 *    here, `https://wsrv.nl/...` hung as an `<img>` for 20s+ while the identical URL
 *    returned 200 in 0.4s from `curl`, and `fetch()` in the same page resolved it in
 *    354ms. A domain can be filtered for one request type, and an image tag silently
 *    never fires `load` or `error` when it is.
 *  - So when a proxy is configured, the browser fetches **our own route**
 *    (`/api/images/<size>/<file>`), which asks the proxy server-side with a real
 *    timeout and caches the bytes. Same origin, so no domain filtering, no CORS and no
 *    CSP exception sits between the poster and the page.
 *
 * With no proxy configured the direct CDN URL is returned unchanged — the deployment
 * outside Iran does not need the hop.
 */
export const getTmdbImageUrl = (
  path: string | null | undefined,
  type: TmdbImageType = 'poster',
  size?: TmdbImageSize,
): string | null => {
  if (!path) return null;
  const defaultSize = type === 'poster' ? 'w500' : type === 'backdrop' ? 'w1280' : 'w185';
  const selectedSize = size ?? defaultSize;
  try {
    const proxy = publicEnv.tmdbImageProxyUrl;
    if (!proxy) return `${resolveImageBaseUrl()}/${selectedSize}${path}`;
    if (!isTmdbImageSegmentSize(selectedSize)) return null;
    return buildTmdbImageSrc(selectedSize, path.replace(/^\//, ''));
  } catch {
    return null;
  }
};

export const getPosterPlaceholderColor = (title: string): string => {
  const safeTitle = typeof title === 'string' && title ? title : 'untitled';
  return getGradientForTitle(safeTitle) ?? 'from-zinc-800 to-zinc-900';
};
