import { IconLoader2, IconRotateClockwise } from '@tabler/icons-react';
import { RewatchHistoryRow } from '@/features/rewatch/components/RewatchHistoryRow';
import type { RewatchHistoryListProps } from '@/features/rewatch/types/rewatchHistoryList';

/** The scrollable list: loading, empty, or the rows newest-first. */
export const RewatchHistoryList = ({
  loading,
  entries,
  editingId,
  editValue,
  onEditValueChange,
  onBeginEdit,
  onCancelEdit,
  onSaveEdit,
  onDelete,
  pending,
  saving,
  deletingId,
}: RewatchHistoryListProps) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-xs text-ink-muted">
        <IconLoader2 size={16} className="animate-spin text-accent-ink" />
        <span>Loading watches…</span>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
        <IconRotateClockwise size={22} className="text-accent-ink/70" />
        <p className="text-xs text-ink-muted">No watches logged yet.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {entries.map((entry) => (
        <RewatchHistoryRow
          key={entry.id}
          entry={entry}
          editing={editingId === entry.id}
          editValue={editValue}
          onEditValueChange={onEditValueChange}
          onBeginEdit={onBeginEdit}
          onCancelEdit={onCancelEdit}
          onSaveEdit={onSaveEdit}
          onDelete={onDelete}
          pending={pending}
          saving={saving}
          deleting={deletingId === entry.id}
        />
      ))}
    </ul>
  );
};
