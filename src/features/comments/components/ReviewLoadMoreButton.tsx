import { IconLoader2 } from '@tabler/icons-react';
import type { ReviewLoadMoreButtonProps } from '@/features/comments/types/reviewLoadMoreButton';

/** Cursor pagination: one more page of reviews. */
export const ReviewLoadMoreButton = ({ loading, onClick }: ReviewLoadMoreButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={loading}
    className="apple-pill-btn w-full cursor-pointer border border-line bg-surface-soft px-4 py-2 text-xs font-semibold text-ink-secondary hover:bg-surface-soft-hover disabled:cursor-wait disabled:opacity-50"
  >
    {loading ? <IconLoader2 size={14} className="animate-spin motion-reduce:animate-none" /> : null}
    {loading ? 'Loading…' : 'Load more'}
  </button>
);
