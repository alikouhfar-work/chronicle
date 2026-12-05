export { CommentContent } from '@/features/comments/components/CommentContent';
export { MediaCommentTabs } from '@/features/comments/components/MediaCommentTabs';
export { MediaCommentTabsSkeleton } from '@/features/comments/components/MediaCommentTabsSkeleton';
export { PublicReviewsPanel } from '@/features/comments/components/PublicReviewsPanel';
export { getCommentViewer } from '@/features/comments/services/getCommentViewer';
export { getCommentById } from '@/features/comments/services/getCommentById';
export { listComments } from '@/features/comments/services/listComments';

export {
  createComment,
  updateComment,
  deleteComment,
} from '@/features/comments/actions';

// Result types
export type {
  CreateCommentResult,
  UpdateCommentResult,
  DeleteCommentResult,
  GetCommentByIdResult,
  ListCommentsResult,
} from '@/features/comments/types';

export type {
  MediaCommentTab,
  MediaCommentPersonalNotes,
  MediaCommentTabsProps,
} from '@/features/comments/types/mediaCommentTabs';

// Constants (runtime values live outside the types barrel)
export {
  COMMENT_MIN_LENGTH,
  COMMENT_MAX_LENGTH,
  MAX_ATTACHMENTS,
  DEFAULT_COMMENT_LIMIT,
  COMMENT_SORT,
} from '@/features/comments/constants';

/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Everything below is what code OUTSIDE `src/features/comments/` may import; this file
 * is the only legal entry point, and calling code must never deep-import an internal
 * file. The list was derived from real call sites, so it is the exported capability
 * set rather than the whole module, and internals stay unexported on purpose. Add a
 * re-export here only when a genuine external consumer needs it.
 */
export { parseModerationDecision } from './lib/parseModerationDecision';
export { planAttachmentSweep } from './lib/planAttachmentSweep';
export { readCappedBody } from './lib/readCappedBody';
export { sniffImageType } from './lib/sniffImageType';
export { APP_MEDIA_TYPE, PRISMA_MEDIA_TYPE, isCommentMediaType, isTmdbId } from './lib/validation';
export type { CommentAuthor, CommentMediaType } from './types';
export type { CommentMimeType } from './types/commentMimeType';
export type { InitialCommentPage } from './types/initialCommentPage';
