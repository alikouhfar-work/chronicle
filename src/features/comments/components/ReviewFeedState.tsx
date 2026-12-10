import { ButtonLink } from '@/shared/ui/ButtonLink';
import { IconAlertCircle, IconMessage } from '@tabler/icons-react';
import { CommentSkeleton } from '@/features/comments/components/CommentSkeleton';
import type { ReviewFeedStateProps } from '@/features/comments/types/reviewFeedState';
import { Button } from '@/shared/ui/Button';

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
        <Button type="button" onClick={onRetry} variant="outline" tone="neutral" size="sm">
          Retry
        </Button>
      </div>
    );
  }

  if (hasComments) return null;

  return (
    <div className="glass-card flex flex-col items-center justify-center gap-3 rounded-card border border-line p-8 py-10 text-center">
      <IconMessage size={20} className="text-ink-subtle" />
      <p className="text-sm text-ink-muted">No public reviews yet. Be the first to share yours.</p>
      {!viewerSignedIn && (
        <ButtonLink href={signInHref} variant="solid" tone="accent" size="md">
          Sign in to review
        </ButtonLink>
      )}
    </div>
  );
};
