import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { uploadCommentAttachments } from './uploadCommentAttachments';
import { COMMENT_MAX_IMAGE_BYTES, MAX_ATTACHMENTS } from '@/features/comments/constants';
import { server } from '@/test/msw';

const png = (name = 'a.png') =>
  new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], name, { type: 'image/png' });

const okPayload = {
  ok: true,
  key: 'comment-attachments/1-a.png',
  url: '/api/comments/files/comment-attachments/1-a.png',
  mimeType: 'image/png',
  sizeBytes: 4,
};

/** Counts real requests reaching the upload endpoint. */
let uploadCalls = 0;

beforeEach(() => {
  uploadCalls = 0;
  server.use(
    http.post('*/api/comments/upload', () => {
      uploadCalls += 1;
      return HttpResponse.json(okPayload);
    }),
  );
});

describe('uploadCommentAttachments', () => {
  it('rejects a batch that would exceed the attachment cap', async () => {
    const files = Array.from({ length: MAX_ATTACHMENTS + 1 }, (_, i) => png(`${i}.png`));

    const result = await uploadCommentAttachments(files, 0);

    expect(result).toEqual({
      ok: false,
      error: `You can attach up to ${MAX_ATTACHMENTS} images.`,
    });
    expect(uploadCalls).toBe(0);
  });

  it('counts images already attached toward the cap', async () => {
    const result = await uploadCommentAttachments([png()], MAX_ATTACHMENTS);

    expect(result.ok).toBe(false);
    expect(uploadCalls).toBe(0);
  });

  it('rejects a type the server would refuse', async () => {
    const svg = new File(['<svg/>'], 'x.svg', { type: 'image/svg+xml' });

    const result = await uploadCommentAttachments([svg], 0);

    expect(result).toEqual({
      ok: false,
      error: 'Only JPEG, PNG, and WebP images are supported.',
    });
    expect(uploadCalls).toBe(0);
  });

  it('rejects an oversized image before uploading', async () => {
    const huge = new File([new Uint8Array(COMMENT_MAX_IMAGE_BYTES + 1)], 'big.png', {
      type: 'image/png',
    });

    const result = await uploadCommentAttachments([huge], 0);

    expect(result).toEqual({ ok: false, error: 'Each image must be 5MB or smaller.' });
    expect(uploadCalls).toBe(0);
  });

  it('maps a successful response onto pending attachments', async () => {
    const result = await uploadCommentAttachments([png()], 0);

    expect(result).toEqual({
      ok: true,
      attachments: [
        {
          id: okPayload.key,
          url: okPayload.url,
          mimeType: okPayload.mimeType,
          sizeBytes: okPayload.sizeBytes,
        },
      ],
    });
    expect(uploadCalls).toBe(1);
  });

  it('uses the sniffed mimeType from the response, not the client claim', async () => {
    server.use(
      http.post('*/api/comments/upload', () =>
        HttpResponse.json({ ...okPayload, mimeType: 'image/webp' }),
      ),
    );
    const webpClaimedAsJpeg = new File([new Uint8Array([1])], 'x.jpg', { type: 'image/jpeg' });

    const result = await uploadCommentAttachments([webpClaimedAsJpeg], 0);

    expect(result.ok && result.attachments[0]?.mimeType).toBe('image/webp');
  });

  it('surfaces the server error message', async () => {
    server.use(
      http.post('*/api/comments/upload', () =>
        HttpResponse.json({ ok: false, error: 'Too many uploads today.' }, { status: 429 }),
      ),
    );

    const result = await uploadCommentAttachments([png()], 0);

    expect(result).toEqual({ ok: false, error: 'Too many uploads today.' });
  });

  it('reports an unsuccessful response with no body', async () => {
    server.use(http.post('*/api/comments/upload', () => new HttpResponse(null, { status: 500 })));

    const result = await uploadCommentAttachments([png()], 0);

    expect(result).toEqual({ ok: false, error: 'Upload failed.' });
  });
});
