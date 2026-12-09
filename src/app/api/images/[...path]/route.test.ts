import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const callRoute = (path: string[]) =>
  GET(new Request('http://localhost/api/images'), { params: Promise.resolve({ path }) });

const imageResponse = (bytes = 3) =>
  new Response(new Uint8Array(bytes).fill(7), {
    status: 200,
    headers: { 'content-type': 'image/jpeg', 'content-length': String(bytes) },
  });

describe('GET /api/images/[...path]', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL', 'https://images.weserv.nl');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('proxies a valid poster and marks it immutable', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      void input;
      return imageResponse();
    });
    vi.stubGlobal('fetch', fetchMock);

    const response = await callRoute(['w500', 'abc.jpg']);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/jpeg');
    expect(response.headers.get('cache-control')).toContain('immutable');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');

    const asked = String(fetchMock.mock.calls[0]?.[0]);
    expect(asked).toBe('https://images.weserv.nl/?url=image.tmdb.org%2Ft%2Fp%2Fw500%2Fabc.jpg');
  });

  it('404s an invalid path without opening a socket', async () => {
    const fetchMock = vi.fn(async () => imageResponse());
    vi.stubGlobal('fetch', fetchMock);

    expect((await callRoute(['w999', 'abc.jpg'])).status).toBe(404);
    expect((await callRoute(['w500', '../etc/passwd'])).status).toBe(404);
    expect((await callRoute(['w500', 'evil.svg'])).status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('502s an upstream that is not an image', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('<html>', { status: 200, headers: { 'content-type': 'text/html' } })),
    );

    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(502);
  });

  it('502s an oversized body, by header and by actual bytes', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(new Uint8Array(1), {
            status: 200,
            headers: { 'content-type': 'image/jpeg', 'content-length': String(9 * 1024 * 1024) },
          }),
      ),
    );
    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(502);

    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(new Uint8Array(9 * 1024 * 1024), {
            status: 200,
            headers: { 'content-type': 'image/jpeg' },
          }),
      ),
    );
    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(502);
  });

  it('404s when the upstream fails or times out, so the placeholder stays', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('gone', { status: 404 })));
    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(404);

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new DOMException('The operation timed out.', 'TimeoutError');
      }),
    );
    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(404);
  });
});
