import {
  COMMENT_ALLOWED_IMAGE_TYPES,
  COMMENT_MAX_IMAGE_BYTES,
  MAX_ATTACHMENTS,
} from '@/features/comments/constants';
import type {
  PendingCommentAttachment,
  UploadCommentAttachmentsResult,
  UploadedAttachmentPayload,
} from '@/features/comments/types';

/**
 * Client-side pre-checks and the multipart POST for one batch of images.
 *
 * The rules here mirror the server's, but they are a courtesy only: the route
 * re-checks Content-Length, streams through a hard cap, and derives the stored
 * type from magic bytes. Anything this returns as `ok` is still unverified.
 */
export const uploadCommentAttachments = async (
  files: File[],
  existingCount: number,
): Promise<UploadCommentAttachmentsResult> => {
  if (existingCount + files.length > MAX_ATTACHMENTS) {
    return { ok: false, error: `You can attach up to ${MAX_ATTACHMENTS} images.` };
  }

  const invalidType = files.find((file) => !COMMENT_ALLOWED_IMAGE_TYPES.includes(file.type));
  if (invalidType) {
    return { ok: false, error: 'Only JPEG, PNG, and WebP images are supported.' };
  }

  const tooLarge = files.find((file) => file.size > COMMENT_MAX_IMAGE_BYTES);
  if (tooLarge) {
    return { ok: false, error: 'Each image must be 5MB or smaller.' };
  }

  const uploaded: PendingCommentAttachment[] = [];

  try {
    for (const file of files) {
      const formData = new FormData();
      formData.set('file', file);

      const response = await fetch('/api/comments/upload', { method: 'POST', body: formData });
      const payload = (await response.json().catch(() => null)) as UploadedAttachmentPayload | null;

      if (!response.ok || !payload?.ok || !payload.url || !payload.mimeType) {
        throw new Error(payload?.error ?? 'Upload failed.');
      }

      uploaded.push({
        id: payload.key ?? payload.url,
        url: payload.url,
        mimeType: payload.mimeType,
        sizeBytes: payload.sizeBytes ?? file.size,
      });
    }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Could not upload image.' };
  }

  return { ok: true, attachments: uploaded };
};
