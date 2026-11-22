import type { NoteView } from '@/modules/notes/types';

export type NoteRowProps = {
  note: NoteView;
  editing: boolean;
  deleting: boolean;
  confirming: boolean;
  saving: boolean;
  onBeginEdit: () => void;
  onCancelEdit: () => void;
  onSave: (content: string) => void;
  onDelete: () => void;
  onRequestConfirm: () => void;
};
