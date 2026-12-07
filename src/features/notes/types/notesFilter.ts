import type { UserNoteEntry } from '@/features/notes/types';

/** What the notes filter currently reports, as one object the view can read. */
export type NotesFilterState = {
  query: string;
  /** False at rest, where the header badge owns the total. */
  isFiltered: boolean;
  shown: number;
  total: number;
  /**
   * The live-region text: `2 of 6 notes` while filtering, empty at rest so the
   * same count is not printed twice on one screen.
   */
  statusLabel: string;
};

export type UseNotesFilterResult = {
  state: NotesFilterState;
  groups: import('@/features/notes/lib/groupNotesByDay').NoteDayGroup[];
  setQuery: (value: string) => void;
  clear: () => void;
};

export type NotesToolbarProps = {
  state: NotesFilterState;
  inputRef: import('react').RefObject<HTMLInputElement | null>;
  onQueryChange: (value: string) => void;
  onClear: () => void;
};

export type NoteDayGroupProps = {
  label: string;
  notes: UserNoteEntry[];
};

export type NoteTimelineProps = {
  groups: import('@/features/notes/lib/groupNotesByDay').NoteDayGroup[];
  editingId: string | null;
  saving: boolean;
  onBeginEdit: (noteId: string) => void;
  onCancelEdit: () => void;
  onSave: (noteId: string, content: string) => void;
  onRequestDelete: (noteId: string) => void;
};

export type NotesEmptyResultProps = {
  query: string;
  onClear: () => void;
};
