'use client';

import { useEffect, useRef } from 'react';
import { NotesToolbar } from '@/features/notes/components/NotesToolbar';
import { NoteTimeline } from '@/features/notes/components/NoteTimeline';
import { NotesEmptyResult } from '@/features/notes/components/NotesEmptyResult';
import { useNotesFilter } from '@/features/notes/hooks/useNotesFilter';
import { useNoteMutations } from '@/features/notes/hooks/useNoteMutations';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import type { NotesTimelineViewProps } from '@/features/notes/types/notesTimelineView';

/**
 * The notes index's interactive shell: the filter, the timeline it produces, the
 * empty state when it produces nothing, and the confirmation that guards a delete.
 *
 * The page stays a Server Component and renders its header through `PageShell`;
 * only the part that owns state lives here.
 *
 * The confirmation is owned at this level rather than inside a card, because the
 * dialog portals to `document.body` while a card is itself a link — it has to be
 * mounted by something outside that link, and it has to outlive the row it
 * describes (the row disappears while the dialog is still fading out).
 *
 * Mutations are applied to the list BEFORE filtering and grouping, so a pending
 * delete cannot leave a date heading with no rows under it and an edit re-groups
 * against the edited text.
 */
export const NotesTimelineView = ({ notes }: NotesTimelineViewProps) => {
  const mutations = useNoteMutations();
  const liveNotes = mutations.visibleNotes(notes);
  const { state, groups, setQuery, clear } = useNotesFilter(liveNotes);
  const inputRef = useRef<HTMLInputElement>(null);

  const pending = mutations.confirmingId
    ? liveNotes.find((note) => note.id === mutations.confirmingId)
    : undefined;

  // `/` focuses the filter, matching the keyboard affordance the field advertises.
  // Ignored while typing in another field so it cannot steal a literal slash.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      inputRef.current?.focus();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <NotesToolbar state={state} inputRef={inputRef} onQueryChange={setQuery} onClear={clear} />

      {state.shown === 0 ? (
        <NotesEmptyResult query={state.query} onClear={clear} />
      ) : (
        <NoteTimeline
          groups={groups}
          editingId={mutations.editingId}
          saving={mutations.saving}
          onBeginEdit={mutations.beginEdit}
          onCancelEdit={mutations.cancelEdit}
          onSave={mutations.save}
          onRequestDelete={mutations.requestDelete}
        />
      )}

      <ConfirmDialog
        open={mutations.confirmingId !== null}
        leaving={mutations.leaving}
        pending={mutations.deleting}
        title="Delete this note?"
        description={
          pending?.mediaTitle
            ? `Your note on ${pending.mediaTitle} will be permanently deleted. This cannot be undone.`
            : 'This note will be permanently deleted. This cannot be undone.'
        }
        confirmLabel="Delete note"
        cancelLabel="Keep note"
        onCancel={mutations.closeConfirm}
        onConfirm={() => {
          if (mutations.confirmingId) void mutations.confirmDelete(mutations.confirmingId);
        }}
      />
    </>
  );
};
