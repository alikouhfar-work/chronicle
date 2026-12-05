import type { CommentAuthor, CommentView } from '@/features/comments/types';

export type ReviewCardProps = {
  comment: CommentView;
  viewer: CommentAuthor | null;
  /** Lowercase handles the viewer follows — their chips get the followed style. */
  followedHandles: ReadonlySet<string>;
  onUpdated: (comment: CommentView) => void;
  onDeleted: (commentId: string) => void;
};
