import { IconCheck, IconLoader2, IconPencil, IconTrash } from '@tabler/icons-react';
import type { ReviewOwnerActionsProps } from '@/features/comments/types/reviewOwnerActions';

/** Edit and two-step delete, shown only on the viewer's own review. */
export const ReviewOwnerActions = ({
  confirming,
  deleting,
  onStartEdit,
  onDeleteClick,
}: ReviewOwnerActionsProps) => (
  <span className="ml-auto flex items-center gap-1">
    <button
      type="button"
      onClick={onStartEdit}
      aria-label="Edit your comment"
      title="Edit comment"
      className="flex size-7 cursor-pointer items-center justify-center rounded-xs bg-surface-soft text-ink-secondary transition-colors hover:bg-surface-soft-hover hover:text-ink"
    >
      <IconPencil size={12} />
    </button>
    <button
      type="button"
      onClick={onDeleteClick}
      disabled={deleting}
      aria-label={confirming ? 'Confirm delete comment' : 'Delete your comment'}
      title={confirming ? 'Click again to delete' : 'Delete comment'}
      className={`flex size-7 cursor-pointer items-center justify-center rounded-xs transition-colors disabled:cursor-wait disabled:opacity-60 ${
        confirming
          ? 'bg-danger/80 text-canvas hover:bg-danger'
          : 'bg-surface-soft text-ink-secondary hover:bg-danger-soft hover:text-danger'
      }`}
    >
      {deleting ? (
        <IconLoader2 size={12} className="animate-spin motion-reduce:animate-none" />
      ) : confirming ? (
        <IconCheck size={12} />
      ) : (
        <IconTrash size={12} />
      )}
    </button>
  </span>
);
