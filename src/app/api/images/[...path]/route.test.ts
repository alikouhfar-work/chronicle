import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { GET } from './route';
import { server } from '@/test/msw';

const callRoute = (path: string[]) =>
  GET(new Request('http://localhost/api/images'), { params: Promise.resolve({ path }) });

const imageResponse = (bytes = 3) =>
  new Response(new Uint8Array(bytes).fill(7), {
    status: 200,
    headers: { 'content-type': 'image/jpeg', 'content-length': String(bytes) },
  });

/** Counts real upstream requests that reached the proxy. */
let upstreamCalls = 0;

const proxy = (respond: () => Response) =>
  http.get('https://images.weserv.nl/*', () => {
    upstreamCalls += 1;
    return respond();
  });

describe('GET /api/images/[...path]', () => {
  beforeEach(() => {
    upstreamCalls = 0;
    vi.stubEnv('NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL', 'https://images.weserv.nl');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    server.use(proxy(() => imageResponse()));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('proxies a valid poster and marks it immutable', async () => {
    const response = await callRoute(['w500', 'abc.jpg']);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/jpeg');
    expect(response.headers.get('cache-control')).toContain('immutable');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(upstreamCalls).toBe(1);
  });

  it('404s an invalid path without opening a socket', async () => {
    expect((await callRoute(['w999', 'abc.jpg'])).status).toBe(404);
    expect((await callRoute(['w500', '../etc/passwd'])).status).toBe(404);
    expect((await callRoute(['w500', 'evil.svg'])).status).toBe(404);
    expect(upstreamCalls).toBe(0);
  });

  it('502s an upstream that is not an image', async () => {
    server.use(
      proxy(
        () =>
          new Response('<html>', {
            status: 200,
            headers: { 'content-type': 'text/html' },
          }),
      ),
    );

    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(502);
  });

  it('502s an oversized body, by header and by actual bytes', async () => {
    server.use(
      proxy(
        () =>
          new Response(new Uint8Array(1), {
            status: 200,
            headers: { 'content-type': 'image/jpeg', 'content-length': String(9 * 1024 * 1024) },
          }),
      ),
    );
    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(502);

    server.use(
      proxy(
        () =>
          new Response(new Uint8Array(9 * 1024 * 1024), {
            status: 200,
            headers: { 'content-type': 'image/jpeg' },
          }),
      ),
    );
    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(502);
  });

  it('404s when the upstream fails or times out, so the placeholder stays', async () => {
    server.use(proxy(() => new Response('gone', { status: 404 })));
    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(404);

    server.use(proxy(() => HttpResponse.error()));
    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(404);
  });
});
