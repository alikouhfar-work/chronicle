import type { UserNoteEntry } from '@/features/notes/types';

export type NoteCardProps = {
  note: UserNoteEntry;
  /** This row is showing its editor instead of its text. */
  editing: boolean;
  /** The editor is waiting on the server. */
  saving: boolean;
  onBeginEdit: () => void;
  onCancelEdit: () => void;
  onSave: (content: string) => void;
  /** Opens the confirmation — the card never deletes anything itself. */
  onRequestDelete: () => void;
};
