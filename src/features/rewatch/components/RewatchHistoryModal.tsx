'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { IconHistory } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { addRewatch } from '@/features/rewatch/actions/addRewatch';
import { loadRewatchHistory } from '@/features/rewatch/actions/loadRewatchHistory';
import { removeRewatch } from '@/features/rewatch/actions/removeRewatch';
import { undoUnwatch } from '@/features/rewatch/actions/undoUnwatch';
import { updateRewatchLog } from '@/features/rewatch/actions/updateRewatchLog';
import { RewatchHistoryFooter } from '@/features/rewatch/components/RewatchHistoryFooter';
import { RewatchHistoryList } from '@/features/rewatch/components/RewatchHistoryList';
import { toDateTimeInputValue } from '@/features/rewatch/lib/rewatchDate';
import type {
  RewatchHistoryEntry,
  RewatchHistoryModalProps,
} from '@/features/rewatch/types/rewatch';
import { toastError, toastSuccess } from '@/shared/lib/toast';
import { Button } from '@/shared/ui/Button';

export const RewatchHistoryModal = ({
  mediaType,
  mediaId,
  title,
  initialCount,
  onCountChange,
  onClose,
}: RewatchHistoryModalProps) => {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Stable per attempt so a retried add cannot double-log the watch.
  const addRequestId = useRef<string>(crypto.randomUUID());
  const [history, setHistory] = useState<RewatchHistoryEntry[] | null>(null);
  const [count, setCount] = useState(initialCount);
  const [customDate, setCustomDate] = useState(() => toDateTimeInputValue());
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, startAdd] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isSavingEdit, startSaveEdit] = useTransition();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      try {
        dialog.showModal();
      } catch (dialogError) {
        toastError(dialogError, 'Couldn’t open the watch history dialog.');
        onClose();
      }
    }
  }, [onClose]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setIsLoading(true);
      const result = await loadRewatchHistory(mediaType, mediaId);
      if (!active) return;

      if (!result.success) {
        setError(result.error);
        setHistory([]);
        setIsLoading(false);
        return;
      }

      setHistory(result.history);
      setCount(result.rewatchCount);
      onCountChange?.(result.rewatchCount);
      setIsLoading(false);
    };

    void load();
    return () => {
      active = false;
    };
  }, [mediaId, mediaType, onCountChange]);

  const updateCount = (nextCount: number) => {
    setCount(nextCount);
    onCountChange?.(nextCount);
  };

  const handleAdd = () => {
    const selectedDate = customDate ? new Date(customDate) : new Date();
    if (Number.isNaN(selectedDate.getTime())) {
      setError('Choose a valid date and time.');
      return;
    }

    setError(null);
    startAdd(async () => {
      const result = await addRewatch(
        mediaType,
        mediaId,
        selectedDate.toISOString(),
        addRequestId.current,
      );
      if (!result.success) {
        setError(result.error);
        toastError(result.error);
        return;
      }

      setHistory((current) =>
        [...(current ?? []), { id: result.logId, rewatchedAt: result.rewatchedAt }].sort((a, b) =>
          a.rewatchedAt.localeCompare(b.rewatchedAt),
        ),
      );
      updateCount(result.rewatchCount);
      setCustomDate(toDateTimeInputValue());
      router.refresh();
    });
  };

  /**
   * The toast outlives the removal, so the restored rows are re-read rather than
   * patched back in — a batch removal brings back several entries at once.
   */
  const handleUndoRemoval = async (undoToken: string) => {
    const restored = await undoUnwatch(undoToken);

    if (!restored.success) {
      toastError(restored.error);
      return;
    }

    const reloaded = await loadRewatchHistory(mediaType, mediaId);
    if (reloaded.success) {
      setHistory(reloaded.history);
      updateCount(reloaded.rewatchCount);
    }

    router.refresh();
    toastSuccess('The watch history is back as it was.', 'Restored');
  };

  const handleDelete = (logId: string) => {
    setError(null);
    setDeletingId(logId);
    startDelete(async () => {
      const result = await removeRewatch(logId);
      setDeletingId(null);

      if (!result.success) {
        setError(result.error);
        toastError(result.error);
        return;
      }

      setHistory((current) => (current ?? []).filter((entry) => entry.id !== logId));
      updateCount(result.rewatchCount);

      const undoToken = result.undoToken;
      toastSuccess(
        result.removedLogs === 1
          ? 'Watch removed.'
          : `${result.removedLogs} logged watches removed.`,
        'Unwatched',
        undoToken ? { label: 'Undo', onClick: () => void handleUndoRemoval(undoToken) } : undefined,
      );
      router.refresh();
    });
  };

  const isPending = isAdding || isDeleting || isSavingEdit;

  const beginEdit = (entry: RewatchHistoryEntry) => {
    setError(null);
    setEditingId(entry.id);
    setEditValue(toDateTimeInputValue(new Date(entry.rewatchedAt)));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const handleSaveEdit = (logId: string) => {
    const next = new Date(editValue);
    if (Number.isNaN(next.getTime())) {
      setError('Choose a valid date and time.');
      return;
    }

    setError(null);
    startSaveEdit(async () => {
      const result = await updateRewatchLog(logId, next.toISOString());
      if (!result.success) {
        setError(result.error);
        toastError(result.error);
        return;
      }

      setHistory((current) =>
        (current ?? [])
          .map((entry) =>
            entry.id === logId ? { ...entry, rewatchedAt: result.rewatchedAt } : entry,
          )
          .sort((a, b) => a.rewatchedAt.localeCompare(b.rewatchedAt)),
      );
      cancelEdit();
      toastSuccess('Watch date updated.', 'Saved');
      router.refresh();
    });
  };

  const reversedHistory = [...(history ?? [])].reverse();

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(event) => {
        if (isPending) event.preventDefault();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        margin: 0,
        padding: 0,
        border: 0,
        width: '100vw',
        height: '100vh',
        maxWidth: 'none',
        maxHeight: 'none',
        background: 'transparent',
        color: 'inherit',
        overflow: 'hidden',
      }}
      className="backdrop:bg-scrim-soft backdrop:backdrop-blur-md"
    >
      <div
        className="flex h-full w-full items-center justify-center p-4"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isPending) dialogRef.current?.close();
        }}
      >
        <div className="glass-card flex max-h-[90vh] w-full max-w-lg flex-col gap-5 overflow-hidden rounded-card border-line bg-surface-sunken/90 p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold text-ink">
                <IconHistory size={18} className="text-accent-ink" />
                <span>Watch History</span>
              </h3>
              <p className="mt-0.5 text-xs font-medium text-ink-muted">
                {title} • {count} {count === 1 ? 'watch' : 'watches'}
              </p>
            </div>
            <Button
              type="button"
              onClick={() => dialogRef.current?.close()}
              disabled={isPending}
              variant="outline"
              tone="neutral"
              size="sm"
              className="px-3"
            >
              Close
            </Button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto rounded-card border border-line bg-surface-soft">
            <RewatchHistoryList
              loading={isLoading}
              entries={reversedHistory}
              editingId={editingId}
              editValue={editValue}
              onEditValueChange={setEditValue}
              onBeginEdit={beginEdit}
              onCancelEdit={cancelEdit}
              onSaveEdit={handleSaveEdit}
              onDelete={handleDelete}
              pending={isPending}
              saving={isSavingEdit}
              deletingId={isDeleting ? deletingId : null}
            />
          </div>

          <RewatchHistoryFooter
            customDate={customDate}
            onCustomDateChange={setCustomDate}
            onAdd={handleAdd}
            disabled={isPending}
            adding={isAdding}
            loading={isLoading}
            error={error}
          />
        </div>
      </div>
    </dialog>
  );
};
