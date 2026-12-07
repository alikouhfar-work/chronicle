import { NoteCard } from '@/features/notes/components/NoteCard';
import { NoteDayHeading } from '@/features/notes/components/NoteDayHeading';
import type { NoteTimelineProps } from '@/features/notes/types/notesFilter';

/**
 * The notes, grouped by the day they were written.
 *
 * The axis is structure rather than ornament: the spine and the tick are what make
 * the day grouping legible, and removing them removes the grouping with them. It is
 * drawn with one absolutely-positioned hairline behind the ticks rather than a
 * border per row, so a filtered list cannot leave a stray segment behind.
 */
export const NoteTimeline = ({
  groups,
  editingId,
  saving,
  onBeginEdit,
  onCancelEdit,
  onSave,
  onRequestDelete,
}: NoteTimelineProps) => (
  <div className="relative mt-7">
    <span aria-hidden className="bg-line absolute top-2 bottom-5 left-[7px] w-px" />

    <ul className="m-0 list-none p-0">
      {groups.map((group, index) => (
        <li key={group.key} className={index === 0 ? '' : 'mt-6'}>
          <NoteDayHeading label={group.label} count={group.notes.length} />
          <div className="ml-8 flex flex-col gap-3 max-sm:ml-6">
            {group.notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                editing={editingId === note.id}
                saving={saving}
                onBeginEdit={() => onBeginEdit(note.id)}
                onCancelEdit={onCancelEdit}
                onSave={(content) => onSave(note.id, content)}
                onRequestDelete={() => onRequestDelete(note.id)}
              />
            ))}
          </div>
        </li>
      ))}
    </ul>
  </div>
);
