import {
  IconCheck,
  IconLoader2,
  IconPencil,
  IconRotateClockwise,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { formatRewatchedAt } from '@/features/rewatch/lib/rewatchDate';
import type { RewatchHistoryRowProps } from '@/features/rewatch/types/rewatchHistoryRow';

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
          <input
            type="datetime-local"
            value={editValue}
            onChange={(event) => onEditValueChange(event.target.value)}
            aria-label="Watch date and time"
            className="rounded-xs border border-line-control bg-surface-sunken px-2 py-1 text-xs text-ink"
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
          <button
            type="button"
            onClick={() => onSaveEdit(entry.id)}
            disabled={pending}
            aria-label="Save watch date"
            title="Save watch date"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-pill bg-surface-soft text-ink-muted transition-colors hover:bg-accent-bright/20 hover:text-accent-tint disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? <IconLoader2 size={14} className="animate-spin" /> : <IconCheck size={14} />}
          </button>
          <button
            type="button"
            onClick={onCancelEdit}
            disabled={pending}
            aria-label="Cancel date edit"
            title="Cancel date edit"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-pill bg-surface-soft text-ink-muted transition-colors hover:bg-surface-soft-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            <IconX size={14} />
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => onBeginEdit(entry)}
            disabled={pending}
            aria-label="Edit watch date"
            title="Edit watch date"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-pill bg-surface-soft text-ink-muted transition-colors hover:bg-surface-soft-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            <IconPencil size={14} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(entry.id)}
            disabled={pending}
            aria-label="Delete watch entry"
            title="Delete watch entry"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-pill bg-surface-soft text-ink-muted transition-colors hover:bg-danger-soft hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? <IconLoader2 size={14} className="animate-spin" /> : <IconTrash size={14} />}
          </button>
        </>
      )}
    </div>
  </li>
);
