export type RewatchHistoryListProps = {
  loading: boolean;
  entries: Array<{ id: string; rewatchedAt: string }>;
  editingId: string | null;
  editValue: string;
  onEditValueChange: (value: string) => void;
  onBeginEdit: (entry: { id: string; rewatchedAt: string }) => void;
  onCancelEdit: () => void;
  onSaveEdit: (logId: string) => void;
  onDelete: (logId: string) => void;
  pending: boolean;
  saving: boolean;
  deletingId: string | null;
};
