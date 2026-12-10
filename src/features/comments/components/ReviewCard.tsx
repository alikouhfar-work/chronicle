'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { IconAlertCircle, IconX } from '@tabler/icons-react';
import { deleteComment } from '@/features/comments/actions/deleteComment';
import { updateComment } from '@/features/comments/actions/updateComment';
import { CommentContent } from '@/features/comments/components/CommentContent';
import { CommentImageGrid } from '@/features/comments/components/CommentImageGrid';
import { CommentReportButton } from '@/features/comments/components/CommentReportButton';
import { CommentSpoilerReportButton } from '@/features/comments/components/CommentSpoilerReportButton';
import { ReviewEditForm } from '@/features/comments/components/ReviewEditForm';
import { ReviewOwnerActions } from '@/features/comments/components/ReviewOwnerActions';
import { absoluteTime, relativeTime, toGridAttachments } from '@/features/comments/lib/commentFeedFormat';
import type { ReviewCardProps } from '@/features/comments/types/reviewCard';
import { getMonogram } from '@/shared/lib/monogram';
import { toastError } from '@/shared/lib/toast';
import { IconButton } from '@/shared/ui/IconButton';

// Only mounts once a reader opens the reason picker.
const CommentReportForm = dynamic(
  () => import('@/features/comments/components/CommentReportForm').then((m) => m.CommentReportForm),
  { ssr: false },
);

export const ReviewCard = ({
  comment,
  viewer,
  followedHandles,
  onUpdated,
  onDeleted,
}: ReviewCardProps) => {
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [editMentionIds, setEditMentionIds] = useState<Set<string>>(new Set());
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [reasonFormOpen, setReasonFormOpen] = useState(false);
  const [reported, setReported] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const authorName = comment.author.name?.trim() || comment.author.username || 'Chronicle user';
  const handle = comment.author.username;
  // Ownership is decided by the server-provided viewer id only.
  const isOwn = Boolean(viewer && viewer.id === comment.author.id);
  const isHidden = Boolean(comment.hidden);
  const canReport = Boolean(viewer) && !isOwn && !comment.pending && !reported;

  const startEdit = () => {
    setActionError(null);
    setConfirmingDelete(false);
    setEditContent(comment.content);
    setEditMentionIds(new Set());
    setEditing(true);
  };

  const submitEdit = async () => {
    const trimmed = editContent.trim();
    if (!trimmed || savingEdit) return;

    setActionError(null);
    setSavingEdit(true);
    const result = await updateComment(comment.id, { content: trimmed });
    setSavingEdit(false);

    if (!result.success || !result.comment) {
      setActionError(result.error ?? 'Could not update your comment.');
      toastError(result.error, 'Couldn’t update comment.');
      return;
    }

    onUpdated(result.comment);
    setEditing(false);
  };

  const confirmDelete = async () => {
    setActionError(null);
    setDeleting(true);
    const result = await deleteComment(comment.id);
    setDeleting(false);
    setConfirmingDelete(false);

    if (!result.success) {
      setActionError(result.error ?? 'Could not delete your comment.');
      toastError(result.error, 'Couldn’t delete comment.');
      return;
    }

    onDeleted(comment.id);
  };

  return (
    <article
      id={`comment-${comment.id}`}
      aria-busy={comment.pending || undefined}
      className={`glass-card scroll-mt-24 space-y-3 rounded-card border p-5 transition-shadow target:border-accent-ink target:ring-2 target:ring-accent/40 motion-reduce:transition-none sm:p-6 ${
        isHidden ? 'border-warning/30' : 'border-line'
      } ${comment.pending ? 'opacity-70' : ''}`}
    >
      <div className="flex items-start gap-3">
        {comment.author.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={comment.author.image}
            alt=""
            className="size-9 shrink-0 rounded-pill border border-line object-cover"
          />
        ) : (
          <div className="flex size-9 shrink-0 items-center justify-center rounded-pill border border-accent-line bg-accent-bright/15 text-micro font-bold text-accent-ink">
            {getMonogram(authorName)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-sm font-bold text-ink">{authorName}</span>
            {handle && <span className="text-xs font-medium text-ink-muted">@{handle}</span>}
            <time
              dateTime={new Date(comment.createdAt).toISOString()}
              title={absoluteTime(comment.createdAt)}
              className="text-micro text-ink-subtle"
            >
              {relativeTime(comment.createdAt)}
            </time>
            {comment.pending && (
              <span className="text-micro font-semibold text-accent-ink">Posting…</span>
            )}

            {isOwn && !comment.pending && !editing && (
              <ReviewOwnerActions
                confirming={confirmingDelete}
                deleting={deleting}
                onStartEdit={startEdit}
                onDeleteClick={() =>
                  confirmingDelete ? void confirmDelete() : setConfirmingDelete(true)
                }
              />
            )}
          </div>

          {editing ? (
            <ReviewEditForm
              value={editContent}
              onChange={setEditContent}
              mentionIds={editMentionIds}
              onMentionIdsChange={setEditMentionIds}
              saving={savingEdit}
              onCancel={() => setEditing(false)}
              onSave={() => void submitEdit()}
            />
          ) : (
            <>
              {isHidden && (
                <p
                  role="status"
                  className="mt-2 flex items-start gap-2 rounded-control border border-warning/30 bg-warning-soft px-3 py-2 text-micro text-ink-secondary"
                >
                  <IconAlertCircle size={13} className="mt-px shrink-0" />
                  <span>
                    Hidden from public view —{' '}
                    {comment.hiddenReason ?? 'a moderator hid this review.'}
                  </span>
                </p>
              )}

              <CommentContent
                content={comment.content}
                followedHandles={followedHandles}
                className="mt-1.5 text-sm leading-relaxed break-words whitespace-pre-wrap text-ink-secondary"
              />

              <div className="mt-3">
                <CommentImageGrid attachments={toGridAttachments(comment)} />
              </div>

              {canReport && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-2.5">
                  <CommentSpoilerReportButton
                    commentId={comment.id}
                    reported={reported}
                    onReported={() => setReported(true)}
                  />
                  <span className="ml-auto flex items-center gap-1">
                    <CommentReportButton
                      onOpen={() => setReasonFormOpen(true)}
                      disabled={reasonFormOpen}
                    />
                  </span>
                </div>
              )}

              {reasonFormOpen && (
                <CommentReportForm
                  commentId={comment.id}
                  onClose={() => setReasonFormOpen(false)}
                  onReported={() => setReported(true)}
                />
              )}
            </>
          )}

          {actionError && (
            <p role="alert" className="mt-2 flex items-start gap-2 text-micro text-danger">
              <IconAlertCircle size={13} className="mt-px shrink-0" />
              <span>{actionError}</span>
              <IconButton
                type="button"
                onClick={() => setActionError(null)}
                aria-label="Dismiss error"
                variant="ghost"
                size="sm"
                className="ml-auto"
                icon={<IconX size={11} />}
              />
            </p>
          )}
        </div>
      </div>
    </article>
  );
};
