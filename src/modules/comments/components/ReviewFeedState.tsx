import Link from 'next/link';
import { IconAlertCircle, IconMessage } from '@tabler/icons-react';
import { CommentSkeleton } from '@/modules/comments/components/CommentSkeleton';
import type { ReviewFeedStateProps } from '@/modules/comments/types/reviewFeedState';

/**
 * The three non-list faces of the review feed: loading, failed, and empty.
 * Renders nothing once there are reviews to show — the list owns that case.
 */
export const ReviewFeedState = ({
  status,
  errorMessage,
  hasComments,
  viewerSignedIn,
  signInHref,
  onRetry,
}: ReviewFeedStateProps) => {
  if (status === 'loading') {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading public reviews">
        <CommentSkeleton />
        <CommentSkeleton />
        <CommentSkeleton />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="glass-card flex flex-col items-center justify-center gap-3 rounded-card border border-line p-8 py-10 text-center">
        <IconAlertCircle size={20} className="text-danger" />
        <p role="alert" className="max-w-sm text-sm text-ink-muted">
          {errorMessage ?? 'Could not load reviews.'}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="apple-pill-btn cursor-pointer border border-line bg-surface-soft px-4 py-2 text-xs font-semibold text-ink-secondary hover:bg-surface-soft-hover"
        >
          Retry
        </button>
      </div>
    );
  }

  if (hasComments) return null;

  return (
    <div className="glass-card flex flex-col items-center justify-center gap-3 rounded-card border border-line p-8 py-10 text-center">
      <IconMessage size={20} className="text-ink-subtle" />
      <p className="text-sm text-ink-muted">No public reviews yet. Be the first to share yours.</p>
      {!viewerSignedIn && (
        <Link
          href={signInHref}
          className="apple-pill-btn bg-accent px-4 py-2 text-xs font-bold text-ink shadow-card shadow-accent/25 hover:bg-accent-strong"
        >
          Sign in to review
        </Link>
      )}
    </div>
  );
};
