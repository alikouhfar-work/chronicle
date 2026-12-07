import Link from 'next/link';
import { IconPencil, IconTrash } from '@tabler/icons-react';
import { NotePoster } from '@/features/notes/components/NotePoster';
import { NoteTimestamp } from '@/features/notes/components/NoteTimestamp';
import { NoteComposer } from '@/features/notes/components/NoteComposer';
import type { NoteCardProps } from '@/features/notes/types/noteCard';

/**
 * One note on the timeline, with its own edit and delete affordances.
 *
 * The title is a plain inline link; the card is not a target. An earlier version
 * stretched the title's hit area across the whole card (`after:inset-0`) to give an
 * 18px link a 44px target. That reads well in isolation and badly in use: the card
 * contains two buttons, so most of the surface became a link that competed with the
 * controls sitting on top of it, and a reader had no way to tell where the link
 * ended. A note is text you read, not a destination — the title says where it goes.
 *
 * Editing swaps the body for the shared `NoteComposer`, so a note is written and
 * rewritten by the same control. The poster, title and date stay put — you are
 * editing the text, not the row's identity.
 *
 * Delete does not happen here: the button only asks. The confirmation lives in the
 * view, because a dialog portalled out of the card has to be owned by something that
 * outlives the row it describes.
 */
export const NoteCard = ({
  note,
  editing,
  saving,
  onBeginEdit,
  onCancelEdit,
  onSave,
  onRequestDelete,
}: NoteCardProps) => {
  const title = note.mediaTitle ?? 'Note';
  const edited = note.updatedAt > note.createdAt;

  return (
    <article className="border-line bg-surface hover:border-line-strong grid grid-cols-[40px_minmax(0,1fr)] gap-2.5 rounded-card border p-3 transition-colors duration-150 sm:grid-cols-[52px_minmax(0,1fr)] sm:gap-3.5 sm:p-3.5">
      <NotePoster
        title={title}
        posterPath={note.mediaPosterPath}
        size={note.mediaTitle ? 'md' : 'sm'}
      />

      <div className="min-w-0">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          {note.mediaHref ? (
            <Link
              href={note.mediaHref}
              className="text-ink hover:text-accent-ink rounded-xs text-sm font-bold underline-offset-2 hover:underline"
            >
              {title}
            </Link>
          ) : (
            <span className="text-ink-secondary text-sm font-bold">{title}</span>
          )}

          {note.mediaType === 'movie' ? (
            <span className="rounded-xs bg-surface-soft text-ink-muted shrink-0 px-1.5 py-0.5 text-micro font-extrabold tracking-label uppercase">
              Film
            </span>
          ) : note.mediaType === 'show' ? (
            <span className="rounded-xs bg-accent-soft text-accent-ink shrink-0 px-1.5 py-0.5 text-micro font-extrabold tracking-label uppercase">
              Series
            </span>
          ) : (
            // An episode's label is its parent and episode number, which is more
            // useful than the word "Episode" and reads as metadata, not a chip.
            <span className="text-ink-subtle text-micro shrink-0 font-semibold">
              {note.mediaSubtitle}
            </span>
          )}

          {!editing && (
            <span className="ml-auto flex gap-0.5">
              <button
                type="button"
                onClick={onBeginEdit}
                aria-label="Edit note"
                title="Edit note"
                className="border-line text-ink-muted hover:bg-surface-soft hover:text-ink-secondary rounded-xs before:absolute before:top-1/2 before:left-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2 relative grid size-7 cursor-pointer place-items-center border bg-transparent transition-colors"
              >
                <IconPencil size={11} aria-hidden />
              </button>
              <button
                type="button"
                onClick={onRequestDelete}
                aria-label="Delete note"
                title="Delete note"
                aria-haspopup="dialog"
                className="border-line text-ink-muted hover:bg-danger-soft hover:text-danger rounded-xs before:absolute before:top-1/2 before:left-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2 relative grid size-7 cursor-pointer place-items-center border bg-transparent transition-colors"
              >
                <IconTrash size={11} aria-hidden />
              </button>
            </span>
          )}
        </div>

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
            <p className="text-ink-secondary m-0 text-sm leading-relaxed [overflow-wrap:break-word] whitespace-pre-wrap text-pretty">
              {note.content}
            </p>

            {/* Created always; edited only when there is an edit, in the same
                relative voice so the two read as a pair rather than a date and a
                badge. `title` carries the exact timestamp for when "2 days ago"
                is not precise enough. */}
            <span className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <NoteTimestamp
                value={note.createdAt}
                title={note.createdAt.toISOString()}
                className="text-micro text-ink-subtle"
              />
              {edited && (
                <>
                  <span aria-hidden className="text-ink-disabled text-micro">
                    ·
                  </span>
                  <span className="text-micro text-ink-subtle">edited</span>
                  <NoteTimestamp
                    value={note.updatedAt}
                    title={note.updatedAt.toISOString()}
                    className="text-micro text-accent-ink font-semibold"
                  />
                </>
              )}
            </span>
          </>
        )}
      </div>
    </article>
  );
};
