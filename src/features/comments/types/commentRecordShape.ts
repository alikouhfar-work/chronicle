import type { CommentAuthor } from '@/features/comments/types';

export type CommentRecordShape = {
  id: string;
  content: string;
  createdAt: Date;
  hiddenAt?: Date | null;
  hiddenReason?: string | null;
  user: CommentAuthor;
  attachments: Array<{
    id: string;
    url: string;
    mimeType: string;
    width: number | null;
    height: number | null;
  }>;
};
