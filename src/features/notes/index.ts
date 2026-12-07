export { PersonalNotesPanel } from '@/features/notes/components/PersonalNotesPanel';
export { NoteComposer } from '@/features/notes/components/NoteComposer';
export { RatingControl } from '@/features/notes/components/RatingControl';

export { listNotes } from '@/features/notes/services/listNotes';

export { createNote, updateNote, deleteNote } from '@/features/notes/actions';

export type {
  CreateNoteInput,
  CreateNoteResult,
  DeleteNoteResult,
  ListNotesResult,
  NoteMediaType,
  NoteView,
  UpdateNoteInput,
  UserNoteEntry,
  UpdateNoteResult,
} from '@/features/notes/types';

export type { PersonalNotesPanelProps } from '@/features/notes/types/personalNotesPanel';

// Constants (runtime values live outside the types barrel)
export { NOTE_MAX_LENGTH, NOTE_MIN_LENGTH, NOTE_PAGE_SIZE } from '@/features/notes/constants';

/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Everything below is what code OUTSIDE `src/features/notes/` may import; this file
 * is the only legal entry point, and calling code must never deep-import an internal
 * file. The list was derived from real call sites, so it is the exported capability
 * set rather than the whole module, and internals stay unexported on purpose. Add a
 * re-export here only when a genuine external consumer needs it.
 */
export { NoteTimestamp } from './components/NoteTimestamp';
export { NotesTimelineView } from './components/NotesTimelineView';
export { NOTES_PAGE_COPY } from './constants';

// The timeline's grouping rule, exported so the page's copy and the view cannot
// disagree about what a "day" is.
export { countLabel, groupNotesByDay } from './lib/groupNotesByDay';
