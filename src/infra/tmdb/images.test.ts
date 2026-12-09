import { afterEach, describe, expect, it, vi } from 'vitest';
import { getTmdbImageUrl } from './images';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('getTmdbImageUrl', () => {
  it('returns a same-origin proxy path when a proxy is configured', () => {
    vi.stubEnv('NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL', 'https://images.weserv.nl');
    // Same-origin on purpose: the browser must never be asked to reach the proxy's own
    // domain, which is what hung as an <img> from Iran.
    expect(getTmdbImageUrl('/abc.jpg', 'poster', 'w500')).toBe('/api/images/w500/abc.jpg');
    expect(getTmdbImageUrl('/abc.jpg', 'backdrop', 'w1280')).toBe('/api/images/w1280/abc.jpg');
    expect(getTmdbImageUrl('/abc.jpg', 'avatar')).toBe('/api/images/w185/abc.jpg');
  });

  it('returns the direct CDN URL when no proxy is configured', () => {
    vi.stubEnv('NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL', '');
    expect(getTmdbImageUrl('/abc.jpg', 'poster', 'w500')).toBe(
      'https://image.tmdb.org/t/p/w500/abc.jpg',
    );
  });

  it('is null without a path', () => {
    vi.stubEnv('NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL', 'https://images.weserv.nl');
    expect(getTmdbImageUrl(null)).toBeNull();
    expect(getTmdbImageUrl(undefined)).toBeNull();
    expect(getTmdbImageUrl('')).toBeNull();
  });
});
