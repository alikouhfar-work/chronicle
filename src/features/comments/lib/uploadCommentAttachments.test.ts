import { beforeEach, describe, expect, it, vi } from 'vitest';
import { uploadCommentAttachments } from './uploadCommentAttachments';
import { COMMENT_MAX_IMAGE_BYTES, MAX_ATTACHMENTS } from '@/features/comments/constants';

const png = (name = 'a.png') =>
  new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], name, { type: 'image/png' });

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

const okPayload = {
  ok: true,
  key: 'comment-attachments/1-a.png',
  url: '/api/comments/files/comment-attachments/1-a.png',
  mimeType: 'image/png',
  sizeBytes: 4,
};

describe('uploadCommentAttachments', () => {
  it('rejects a batch that would exceed the attachment cap', async () => {
    const files = Array.from({ length: MAX_ATTACHMENTS + 1 }, (_, i) => png(`${i}.png`));

    const result = await uploadCommentAttachments(files, 0);

    expect(result).toEqual({
      ok: false,
      error: `You can attach up to ${MAX_ATTACHMENTS} images.`,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('counts images already attached toward the cap', async () => {
    const result = await uploadCommentAttachments([png()], MAX_ATTACHMENTS);

    expect(result.ok).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects a type the server would refuse', async () => {
    const svg = new File(['<svg/>'], 'x.svg', { type: 'image/svg+xml' });

    const result = await uploadCommentAttachments([svg], 0);

    expect(result).toEqual({
      ok: false,
      error: 'Only JPEG, PNG, and WebP images are supported.',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects an oversized image before uploading', async () => {
    const huge = new File([new Uint8Array(COMMENT_MAX_IMAGE_BYTES + 1)], 'big.png', {
      type: 'image/png',
    });

    const result = await uploadCommentAttachments([huge], 0);

    expect(result).toEqual({ ok: false, error: 'Each image must be 5MB or smaller.' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('maps a successful response onto pending attachments', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => okPayload });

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
    expect(fetchMock).toHaveBeenCalledWith('/api/comments/upload', expect.anything());
  });

  it('uses the sniffed mimeType from the response, not the client claim', async () => {
    const webpClaimedAsJpeg = new File([new Uint8Array([1])], 'x.jpg', { type: 'image/jpeg' });
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ ...okPayload, mimeType: 'image/webp' }),
    });

    const result = await uploadCommentAttachments([webpClaimedAsJpeg], 0);

    expect(result.ok && result.attachments[0]?.mimeType).toBe('image/webp');
  });

  it('surfaces the server error message', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({ ok: false, error: 'Too many uploads today.' }),
    });

    const result = await uploadCommentAttachments([png()], 0);

    expect(result).toEqual({ ok: false, error: 'Too many uploads today.' });
  });

  it('reports an unsuccessful response with no body', async () => {
    fetchMock.mockResolvedValue({ ok: false, json: async () => null });

    const result = await uploadCommentAttachments([png()], 0);

    expect(result).toEqual({ ok: false, error: 'Upload failed.' });
  });
});
