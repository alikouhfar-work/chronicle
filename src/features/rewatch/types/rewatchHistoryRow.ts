import type { RewatchHistoryEntry } from '@/features/rewatch/types/rewatch';

export type RewatchHistoryRowProps = {
  entry: RewatchHistoryEntry;
  editing: boolean;
  editValue: string;
  onEditValueChange: (value: string) => void;
  onBeginEdit: (entry: RewatchHistoryEntry) => void;
  onCancelEdit: () => void;
  onSaveEdit: (logId: string) => void;
  onDelete: (logId: string) => void;
  /** Any in-flight transition disables every row control. */
  pending: boolean;
  saving: boolean;
  deleting: boolean;
};
