import type { PendingCommentAttachment } from '@/features/comments/types';

/**
 * What `/api/comments/upload` answers. The server derives the real type from
 * the bytes, so `mimeType` here is the sniffed value, never the client's claim.
 */
export type UploadedAttachmentPayload = {
  ok?: boolean;
  error?: string;
  key?: string;
  url?: string;
  mimeType?: string;
  sizeBytes?: number;
};

/** Either the uploaded rows or one user-facing reason the batch failed. */
export type UploadCommentAttachmentsResult =
  | { ok: true; attachments: PendingCommentAttachment[] }
  | { ok: false; error: string };
