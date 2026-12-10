'use client';

import { useCallback, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteNote } from '@/features/notes/actions/deleteNote';
import { updateNote } from '@/features/notes/actions/updateNote';
import { CONFIRM_CLOSE_ANIMATION_MS } from '@/shared/constants/confirmDialog';
import { toastError, toastSuccess } from '@/shared/lib/toast';
import type { UserNoteEntry } from '@/features/notes/types';
import type {
  NoteEdits,
  UseNoteMutationsResult,
} from '@/features/notes/types/noteMutations';

/**
 * Edit and delete for the notes index.
 *
 * The actions already exist and already check ownership on the server, so this owns
 * only the UI state around them: which row is being edited, which row is asking for
 * confirmation, and what happens optimistically while the server answers.
 *
 * Edits are applied to a local map rather than to the server's `notes` prop. The page
 * is a Server Component whose rows arrive as props, so mutating them in place would
 * be lying about state the server owns; the map is the honest shape — "the viewer
 * changed this row, here is the new value" — and it survives until `router.refresh()`
 * brings the authoritative row back.
 *
 * Deletes are different: the row is going away, so it is removed from the visible
 * set immediately and restored only if the action fails. That keeps the row from
 * staying on screen after the user confirmed it should not be there.
 */
export const useNoteMutations = (): UseNoteMutationsResult => {
  const router = useRouter();
  const [edits, setEdits] = useState<NoteEdits>({});
  const [removed, setRemoved] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const closeTimer = useRef<number | null>(null);

  const beginEdit = useCallback((noteId: string) => {
    setEditingId(noteId);
    setConfirmingId(null);
  }, []);

  const cancelEdit = useCallback(() => setEditingId(null), []);

  const save = useCallback(async (noteId: string, content: string) => {
    setSaving(true);
    const result = await updateNote(noteId, { content });
    setSaving(false);

    if (!result.success || !result.note) {
      toastError(result.error, 'Couldn’t update note.');
      return;
    }

    // `updatedAt` travels with the edit. Without it the row keeps its old
    // timestamp until `router.refresh()` lands, so the "edited" line the user was
    // promised would appear a beat late — or not at all if the refresh is slow.
    setEdits((previous) => ({
      ...previous,
      [noteId]: { content: result.note!.content, updatedAt: new Date() },
    }));
    setEditingId(null);
    toastSuccess('Note updated.');
    // The server row is the authority; refresh so the page's props match.
    router.refresh();
  }, [router]);

  const closeConfirm = useCallback(() => {
    setLeaving(true);
    closeTimer.current = window.setTimeout(() => {
      setConfirmingId(null);
      setLeaving(false);
    }, CONFIRM_CLOSE_ANIMATION_MS);
  }, []);

  const requestDelete = useCallback((noteId: string) => setConfirmingId(noteId), []);

  const confirmDelete = useCallback(
    async (noteId: string) => {
      // Optimistic: the row must leave the list the user just confirmed.
      closeConfirm();
      setRemoved((previous) => [...previous, noteId]);
      setDeleting(true);

      const result = await deleteNote(noteId);
      setDeleting(false);

      if (!result.success) {
        // Put it back: the delete did not happen, so the row still exists.
        setRemoved((previous) => previous.filter((id) => id !== noteId));
        toastError(result.error, 'Couldn’t delete note.');
        return;
      }

      toastSuccess('Note deleted.');
      router.refresh();
    },
    [closeConfirm, router],
  );

  const visibleNotes = useCallback(
    (notes: UserNoteEntry[]): UserNoteEntry[] =>
      notes
        .filter((note) => !removed.includes(note.id))
        .map((note) => {
          const edit = edits[note.id];
          return edit === undefined
            ? note
            : { ...note, content: edit.content, updatedAt: edit.updatedAt };
        }),
    [edits, removed],
  );

  return {
    editingId,
    confirmingId,
    saving,
    deleting,
    leaving,
    beginEdit,
    cancelEdit,
    save,
    requestDelete,
    closeConfirm,
    confirmDelete,
    visibleNotes,
  };
};
