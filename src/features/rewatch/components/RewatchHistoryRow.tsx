import {
  IconCheck,
  IconPencil,
  IconRotateClockwise,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { formatRewatchedAt } from '@/features/rewatch/lib/rewatchDate';
import type { RewatchHistoryRowProps } from '@/features/rewatch/types/rewatchHistoryRow';
import { Input } from '@/shared/ui/Input';
import { IconButton } from '@/shared/ui/IconButton';

/** One logged watch: its date, inline date editing, and the delete control. */
export const RewatchHistoryRow = ({
  entry,
  editing,
  editValue,
  onEditValueChange,
  onBeginEdit,
  onCancelEdit,
  onSaveEdit,
  onDelete,
  pending,
  saving,
  deleting,
}: RewatchHistoryRowProps) => (
  <li className="flex items-center justify-between gap-3 px-4 py-3">
    <div className="flex items-center gap-2.5">
      <span className="flex size-8 items-center justify-center rounded-pill bg-accent-bright/12 text-accent-ink">
        <IconRotateClockwise size={14} />
      </span>
      <div>
        {editing ? (
          <Input
            type="datetime-local"
            value={editValue}
            onChange={(event) => onEditValueChange(event.target.value)}
            aria-label="Watch date and time"
            size="sm"
          />
        ) : (
          <p className="text-xs font-semibold text-ink-secondary">
            {formatRewatchedAt(entry.rewatchedAt)}
          </p>
        )}
        <p className="text-micro text-ink-muted">{editing ? 'Edit the date' : 'Watch logged'}</p>
      </div>
    </div>

    <div className="flex items-center gap-1.5">
      {editing ? (
        <>
          <IconButton
            type="button"
            onClick={() => onSaveEdit(entry.id)}
            disabled={pending}
            loading={saving}
            aria-label="Save watch date"
            title="Save watch date"
            icon={<IconCheck size={14} />}
            variant="soft"
            tone="neutral"
            size="md"
          />
          <IconButton
            type="button"
            onClick={onCancelEdit}
            disabled={pending}
            aria-label="Cancel date edit"
            title="Cancel date edit"
            icon={<IconX size={14} />}
            variant="soft"
            tone="neutral"
            size="md"
          />
        </>
      ) : (
        <>
          <IconButton
            type="button"
            onClick={() => onBeginEdit(entry)}
            disabled={pending}
            aria-label="Edit watch date"
            title="Edit watch date"
            icon={<IconPencil size={14} />}
            variant="soft"
            tone="neutral"
            size="md"
          />
          <IconButton
            type="button"
            onClick={() => onDelete(entry.id)}
            disabled={pending}
            loading={deleting}
            aria-label="Delete watch entry"
            title="Delete watch entry"
            icon={<IconTrash size={14} />}
            variant="soft"
            tone="danger"
            size="md"
          />
        </>
      )}
    </div>
  </li>
);
