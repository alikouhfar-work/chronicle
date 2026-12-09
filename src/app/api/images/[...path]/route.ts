import { NextResponse } from 'next/server';
import { publicEnv } from '@/shared/lib/publicEnv';
import { parseTmdbImageSegments } from '@/shared/lib/tmdbImagePath';
import { logWarn } from '@/infra/logging/logger';

/**
 * First-party artwork proxy.
 *
 * The browser never talks to TMDB or to a third-party image host: it asks this route
 * for `/api/images/<size>/<file>`, and the fetch to the upstream happens on the
 * server. That is the whole point, and it was measured rather than assumed — from
 * this network an `<img src="https://wsrv.nl/…">` never fired `load` or `error` while
 * the server-side `curl` returned the same asset in 0.4s, so a browser-side proxy URL
 * is a domain that can be filtered for one request class only.
 *
 * The route is deliberately narrow:
 *  - two segments, a size TMDB actually publishes and a hashed filename — anything
 *    else is a 404 before any socket opens (no open proxy, no path traversal);
 *  - one 20s upstream deadline, so a dead proxy costs a placeholder, not a hung page;
 *  - an 8MB ceiling and an `image/*` content-type check before streaming bytes back;
 *  - immutable caching, because a TMDB path is a content hash and can never change.
 */

const UPSTREAM_TIMEOUT_MS = 20_000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const CDN_BASE = 'https://image.tmdb.org/t/p';

const notFound = (): NextResponse => new NextResponse('Not found', { status: 404 });

const badGateway = (): NextResponse => new NextResponse('Image unavailable', { status: 502 });

export const dynamic = 'force-dynamic';

export const GET = async (
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> => {
  const { path } = await context.params;
  const parsed = parseTmdbImageSegments(path);
  if (!parsed) return notFound();

  const upstreamPath = `${parsed.size}/${parsed.file}`;
  const proxy = publicEnv.tmdbImageProxyUrl;
  const target = proxy
    ? `${proxy}/?url=${encodeURIComponent(`image.tmdb.org/t/p/${upstreamPath}`)}`
    : `${CDN_BASE}/${upstreamPath}`;

  try {
    const response = await fetch(target, {
      cache: 'no-store',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!response.ok) return notFound();

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.startsWith('image/')) return badGateway();

    const declaredLength = Number(response.headers.get('content-length') ?? 0);
    if (declaredLength > MAX_IMAGE_BYTES) return badGateway();

    const body = await response.arrayBuffer();
    if (body.byteLength === 0 || body.byteLength > MAX_IMAGE_BYTES) return badGateway();

    return new NextResponse(body, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(body.byteLength),
        'Cache-Control':
          'public, max-age=31536000, s-maxage=31536000, stale-while-revalidate=604800, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    logWarn({
      event: 'tmdbImageProxy.fetch',
      action: 'proxyImage',
      route: '/api/images/[...path]',
      error,
    });
    return notFound();
  }
};
