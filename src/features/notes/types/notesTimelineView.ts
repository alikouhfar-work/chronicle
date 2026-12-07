import type { UserNoteEntry } from '@/features/notes/types';

export type NotesTimelineViewProps = {
  /** Every note the page's service returned, already scoped and ordered. */
  notes: UserNoteEntry[];
};
