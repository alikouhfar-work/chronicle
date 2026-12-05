'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { createComment } from '@/features/comments/actions/createComment';
import { listComments } from '@/features/comments/services/listComments';
import { ReviewCard } from '@/features/comments/components/ReviewCard';
import { ReviewComposer } from '@/features/comments/components/ReviewComposer';
import { ReviewFeedState } from '@/features/comments/components/ReviewFeedState';
import { ReviewLoadMoreButton } from '@/features/comments/components/ReviewLoadMoreButton';
import { ReviewUnavailableNotice } from '@/features/comments/components/ReviewUnavailableNotice';
import { COMMENT_REVIEW_PAGE_SIZE, MAX_ATTACHMENTS } from '@/features/comments/constants';
import { uploadCommentAttachments } from '@/features/comments/lib/uploadCommentAttachments';
import type {
  CommentCursor,
  CommentView,
  ListCommentsResult,
  PendingCommentAttachment,
} from '@/features/comments/types';
import type { FeedStatus } from '@/features/comments/types/feedStatus';
import type { PublicReviewsPanelProps } from '@/features/comments/types/mediaCommentTabs';
import { usePrefersReducedMotion } from '@/shared/hooks/usePrefersReducedMotion';
import { toastError } from '@/shared/lib/toast';

/**
 * The public review feed: pagination, optimistic writes, uploads, and the
 * deep-link affordances. The first page arrives server-rendered; everything
 * after it is this component's.
 */
export const PublicReviewsPanel = ({
  mediaType,
  tmdbId,
  viewer,
  active = true,
  initialReviews,
}: PublicReviewsPanelProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const reducedMotion = usePrefersReducedMotion();

  // Set by notification deep links (`?mention=unavailable`) when the target
  // comment was deleted. Non-blocking: the feed stays fully usable.
  const [showUnavailableNotice, setShowUnavailableNotice] = useState(
    () => searchParams.get('mention') === 'unavailable',
  );

  const [comments, setComments] = useState<CommentView[]>(initialReviews?.comments ?? []);
  const [cursor, setCursor] = useState<CommentCursor | undefined>(initialReviews?.nextCursor);
  const [hasMore, setHasMore] = useState(Boolean(initialReviews?.hasMore));
  const [status, setStatus] = useState<FeedStatus>(initialReviews ? 'ready' : 'loading');
  const [loadingMore, setLoadingMore] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);
  // Handles the viewer follows, so their mention chips read as "someone you
  // know". Server-provided for the first page; merged as pages load.
  const [followedHandles, setFollowedHandles] = useState<ReadonlySet<string>>(
    () => new Set(initialReviews?.followedHandles ?? []),
  );

  const [content, setContent] = useState('');
  const [mentionIds, setMentionIds] = useState<Set<string>>(new Set());
  const [attachments, setAttachments] = useState<PendingCommentAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);

  const applyFirstPage = (result: ListCommentsResult) => {
    setComments(result.comments);
    setCursor(result.nextCursor);
    setHasMore(result.hasMore);
    setFollowedHandles(new Set(result.followedHandles ?? []));
    setStatus('ready');
  };

  const loadInitial = useCallback(async () => {
    setStatus('loading');
    setFeedError(null);

    const result = await listComments(mediaType, tmdbId, undefined, COMMENT_REVIEW_PAGE_SIZE);
    if (result.success) {
      applyFirstPage(result);
    } else {
      setFeedError(result.error ?? 'Could not load reviews.');
      setStatus('error');
    }
  }, [mediaType, tmdbId]);

  useEffect(() => {
    // Skip the mount fetch when the server already rendered the first page.
    if (initialReviews) return;
    // Synchronous loading state is intentional: the skeleton must paint
    // before the server action resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadInitial();
  }, [loadInitial, initialReviews]);

  // Deep-link support: `#comment-<id>` scrolls the node into view once the
  // feed has rendered. The persistent highlight itself is pure CSS (`target:`)
  // so it works without an extra state pass.
  useEffect(() => {
    if (!active || status !== 'ready') return;

    const hash = typeof window === 'undefined' ? '' : window.location.hash;
    if (!hash.startsWith('#comment-')) return;

    const element = document.getElementById(hash.slice(1));
    if (!element) return;

    element.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  }, [active, comments.length, reducedMotion, status]);

  const loadMore = async () => {
    if (!cursor || loadingMore) return;

    setLoadingMore(true);
    const result = await listComments(mediaType, tmdbId, cursor, COMMENT_REVIEW_PAGE_SIZE);
    setLoadingMore(false);

    if (!result.success) {
      toastError(result.error, 'Couldn’t load more reviews.');
      return;
    }

    setComments((previous) => {
      const seen = new Set(previous.map((comment) => comment.id));
      return [...previous, ...result.comments.filter((comment) => !seen.has(comment.id))];
    });
    setCursor(result.nextCursor);
    setHasMore(result.hasMore);
    setFollowedHandles((previous) => new Set([...previous, ...(result.followedHandles ?? [])]));
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList?.length) return;

    setComposerError(null);
    setUploading(true);
    const outcome = await uploadCommentAttachments(Array.from(fileList), attachments.length);
    setUploading(false);

    if (!outcome.ok) {
      setComposerError(outcome.error);
      return;
    }

    setAttachments((previous) => [...previous, ...outcome.attachments].slice(0, MAX_ATTACHMENTS));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!viewer || submitting || uploading) return;

    const trimmed = content.trim();
    if (!trimmed) return;

    setComposerError(null);
    setSubmitting(true);

    const draftAttachments = attachments;
    const optimisticId = `optimistic-${crypto.randomUUID()}`;
    const optimisticComment: CommentView = {
      id: optimisticId,
      content: trimmed,
      createdAt: new Date(),
      author: viewer,
      attachments: attachments.map((attachment) => ({
        id: attachment.id,
        url: attachment.url,
        mimeType: attachment.mimeType,
        width: attachment.width ?? null,
        height: attachment.height ?? null,
      })),
      pending: true,
    };

    setComments((previous) => [optimisticComment, ...previous]);
    setContent('');
    setMentionIds(new Set());
    setAttachments([]);

    const result = await createComment(undefined, {
      mediaType,
      tmdbId,
      content: trimmed,
      // Client hint only; the server re-extracts mentions from content.
      mentionIds: [...mentionIds],
      attachments: attachments.map(({ url, mimeType, sizeBytes, width, height }) => ({
        url,
        mimeType,
        sizeBytes,
        width,
        height,
      })),
    });

    setSubmitting(false);

    if (result.success) {
      if (result.comment) {
        setComments((previous) =>
          previous.map((comment) => (comment.id === optimisticId ? result.comment! : comment)),
        );
      } else {
        setComments((previous) => previous.filter((comment) => comment.id !== optimisticId));
        void loadInitial();
      }
      return;
    }

    // Roll the optimistic node back and put the draft back in the composer.
    setComments((previous) => previous.filter((comment) => comment.id !== optimisticId));
    setContent(trimmed);
    setAttachments(draftAttachments);
    setComposerError(result.error ?? 'Could not post your review.');
    toastError(result.error, 'Couldn’t post comment.');
  };

  const replaceComment = (updated: CommentView) =>
    setComments((previous) =>
      previous.map((comment) => (comment.id === updated.id ? updated : comment)),
    );

  const removeComment = (commentId: string) =>
    setComments((previous) => previous.filter((comment) => comment.id !== commentId));

  const signInHref = `/login?callbackUrl=${encodeURIComponent(`${pathname}?tab=reviews`)}`;

  return (
    <div className="space-y-4">
      {showUnavailableNotice && (
        <ReviewUnavailableNotice onDismiss={() => setShowUnavailableNotice(false)} />
      )}

      <ReviewComposer
        viewer={viewer}
        content={content}
        onContentChange={setContent}
        mentionIds={mentionIds}
        onMentionIdsChange={setMentionIds}
        attachments={attachments}
        onRemoveAttachment={(attachmentId) =>
          setAttachments((previous) => previous.filter((item) => item.id !== attachmentId))
        }
        onSelectFiles={(fileList) => void handleFiles(fileList)}
        onSubmit={handleSubmit}
        uploading={uploading}
        submitting={submitting}
        error={composerError}
        signInHref={signInHref}
      />

      <ReviewFeedState
        status={status}
        errorMessage={feedError}
        hasComments={comments.length > 0}
        viewerSignedIn={Boolean(viewer)}
        signInHref={signInHref}
        onRetry={() => void loadInitial()}
      />

      {status === 'ready' && comments.length > 0 && (
        <div className="space-y-3" aria-live="polite">
          {comments.map((comment) => (
            <ReviewCard
              key={comment.id}
              comment={comment}
              viewer={viewer}
              followedHandles={followedHandles}
              onUpdated={replaceComment}
              onDeleted={removeComment}
            />
          ))}

          {hasMore && (
            <ReviewLoadMoreButton loading={loadingMore} onClick={() => void loadMore()} />
          )}
        </div>
      )}
    </div>
  );
};
