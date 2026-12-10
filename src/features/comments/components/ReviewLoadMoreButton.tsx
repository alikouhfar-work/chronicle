import type { ReviewLoadMoreButtonProps } from '@/features/comments/types/reviewLoadMoreButton';
import { Button } from '@/shared/ui/Button';

/** Cursor pagination: one more page of reviews. */
export const ReviewLoadMoreButton = ({ loading, onClick }: ReviewLoadMoreButtonProps) => (
  <Button
    type="button"
    onClick={onClick}
    disabled={loading}
    loading={loading}
    variant="soft"
    tone="neutral"
    size="sm"
    fullWidth
  >
    {loading ? 'Loading…' : 'Load more'}
  </Button>
);
