import type { FormEventHandler } from 'react';
import type { CommentAuthor, PendingCommentAttachment } from '@/features/comments/types';

export type ReviewComposerProps = {
  viewer: CommentAuthor | null;
  content: string;
  onContentChange: (value: string) => void;
  mentionIds: Set<string>;
  onMentionIdsChange: (value: Set<string>) => void;
  attachments: PendingCommentAttachment[];
  onRemoveAttachment: (attachmentId: string) => void;
  onSelectFiles: (fileList: FileList | null) => void;
  /** The parent owns the create-comment action and its optimistic write. */
  onSubmit: FormEventHandler<HTMLFormElement>;
  uploading: boolean;
  submitting: boolean;
  error: string | null;
  signInHref: string;
};
