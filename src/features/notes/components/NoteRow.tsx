import { IconLoader2, IconPencil, IconTrash, IconX } from '@tabler/icons-react';
import { NoteComposer } from '@/features/notes/components/NoteComposer';
import type { NoteRowProps } from '@/features/notes/types/noteRow';
import { relativeTime } from '@/features/notes/lib/noteRelativeTime';
import { IconButton } from '@/shared/ui/IconButton';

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
    className={`rounded-card border border-line bg-surface-soft p-3.5 ${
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
            <IconButton
              type="button"
              onClick={onBeginEdit}
              aria-label="Edit note"
              title="Edit note"
              variant="soft"
              size="sm"
              icon={<IconPencil size={12} />}
            />
            <IconButton
              type="button"
              onClick={confirming ? onDelete : onRequestConfirm}
              disabled={deleting}
              aria-label={confirming ? 'Confirm delete note' : 'Delete note'}
              title={confirming ? 'Confirm delete' : 'Delete note'}
              variant={confirming ? 'solid' : 'soft'}
              tone={confirming ? 'danger' : 'neutral'}
              size="sm"
              className={confirming ? undefined : 'hover:bg-danger-soft hover:text-danger'}
              icon={
                deleting ? (
                  <IconLoader2 size={12} className="animate-spin motion-reduce:animate-none" />
                ) : confirming ? (
                  <IconTrash size={12} />
                ) : (
                  <IconX size={12} />
                )
              }
            />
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
