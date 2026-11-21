import { formatDistanceToNow } from 'date-fns';
import { IconLoader2, IconPencil, IconTrash, IconX } from '@tabler/icons-react';
import { NoteComposer } from '@/modules/notes/components/NoteComposer';
import type { NoteRowProps } from '@/modules/notes/types/noteRow';

const relativeTime = (value: Date): string => {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? '' : formatDistanceToNow(date, { addSuffix: true });
};

/** One private note: reading, inline editing, and a two-step delete. */
export const NoteRow = ({
  note,
  editing,
  deleting,
  confirming,
  saving,
  onBeginEdit,
  onCancelEdit,
  onSave,
  onDelete,
  onRequestConfirm,
}: NoteRowProps) => (
  <li
    className={`rounded-card border border-line bg-white/[0.02] p-3.5 ${
      note.pending ? 'opacity-70' : ''
    }`}
  >
    {editing ? (
      <NoteComposer
        label="Save changes"
        initialValue={note.content}
        submitting={saving}
        onSubmit={onSave}
        onCancel={onCancelEdit}
      />
    ) : (
      <>
        <div className="flex items-start justify-between gap-3">
          <p className="flex-1 text-sm leading-relaxed whitespace-pre-wrap text-ink-secondary">
            {note.content}
          </p>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onBeginEdit}
              aria-label="Edit note"
              title="Edit note"
              className="flex size-7 cursor-pointer items-center justify-center rounded-xs bg-surface-soft text-ink-secondary hover:bg-surface-soft-hover"
            >
              <IconPencil size={12} />
            </button>
            <button
              type="button"
              onClick={confirming ? onDelete : onRequestConfirm}
              disabled={deleting}
              aria-label={confirming ? 'Confirm delete note' : 'Delete note'}
              title={confirming ? 'Confirm delete' : 'Delete note'}
              className={`flex size-7 cursor-pointer items-center justify-center rounded-xs text-ink-secondary disabled:cursor-wait disabled:opacity-60 ${
                confirming
                  ? 'bg-danger/80 text-canvas hover:bg-danger'
                  : 'bg-surface-soft hover:bg-danger-soft hover:text-danger'
              }`}
            >
              {deleting ? (
                <IconLoader2 size={12} className="animate-spin motion-reduce:animate-none" />
              ) : confirming ? (
                <IconTrash size={12} />
              ) : (
                <IconX size={12} />
              )}
            </button>
          </div>
        </div>
        <p className="mt-1.5 text-micro text-ink-muted">
          {relativeTime(note.createdAt)}
          {note.updatedAt && note.updatedAt > note.createdAt ? ' · edited' : ''}
        </p>
      </>
    )}
  </li>
);
