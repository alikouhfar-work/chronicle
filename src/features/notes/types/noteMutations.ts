import type { UserNoteEntry } from '@/features/notes/types';

/**
 * Note id → what the viewer just saved, until the server refresh lands.
 *
 * The timestamp is part of the edit, not decoration: the card reports when it was
 * edited, and an optimistic edit that carried only text would show the wrong time
 * until the refresh arrived.
 */
export type NoteEdit = { content: string; updatedAt: Date };
export type NoteEdits = Record<string, NoteEdit>;

/**
 * The mutation state the timeline needs, as one object. Everything here is UI
 * state: the actions themselves already enforce ownership server-side.
 */
export type UseNoteMutationsResult = {
  /** The row currently showing its editor, if any. */
  editingId: string | null;
  /** The row waiting on a delete confirmation, if any. */
  confirmingId: string | null;
  saving: boolean;
  deleting: boolean;
  /** True during the dialog's close transition. */
  leaving: boolean;
  beginEdit: (noteId: string) => void;
  cancelEdit: () => void;
  save: (noteId: string, content: string) => Promise<void>;
  requestDelete: (noteId: string) => void;
  closeConfirm: () => void;
  confirmDelete: (noteId: string) => Promise<void>;
  /** Applies pending edits and drops deleted rows from the server's list. */
  visibleNotes: (notes: UserNoteEntry[]) => UserNoteEntry[];
};

export type NoteCardActionsProps = {
  note: UserNoteEntry;
  editing: boolean;
  saving: boolean;
  onBeginEdit: () => void;
  onCancelEdit: () => void;
  onSave: (content: string) => void;
  onRequestDelete: () => void;
};
