import { IconCheck, IconLoader2, IconPencil, IconTrash } from '@tabler/icons-react';
import type { ReviewOwnerActionsProps } from '@/features/comments/types/reviewOwnerActions';
import { IconButton } from '@/shared/ui/IconButton';

/** Edit and two-step delete, shown only on the viewer's own review. */
export const ReviewOwnerActions = ({
  confirming,
  deleting,
  onStartEdit,
  onDeleteClick,
}: ReviewOwnerActionsProps) => (
  <span className="ml-auto flex items-center gap-1">
    <IconButton
      type="button"
      onClick={onStartEdit}
      aria-label="Edit your comment"
      title="Edit comment"
      variant="soft"
      size="sm"
      icon={<IconPencil size={12} />}
    />
    <IconButton
      type="button"
      onClick={onDeleteClick}
      disabled={deleting}
      aria-label={confirming ? 'Confirm delete comment' : 'Delete your comment'}
      title={confirming ? 'Click again to delete' : 'Delete comment'}
      variant={confirming ? 'solid' : 'soft'}
      tone={confirming ? 'danger' : 'neutral'}
      size="sm"
      className={confirming ? undefined : 'hover:bg-danger-soft hover:text-danger'}
      icon={
        deleting ? (
          <IconLoader2 size={12} className="animate-spin motion-reduce:animate-none" />
        ) : confirming ? (
          <IconCheck size={12} />
        ) : (
          <IconTrash size={12} />
        )
      }
    />
  </span>
);
