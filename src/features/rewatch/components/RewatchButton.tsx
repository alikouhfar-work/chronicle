'use client';

import { useCallback, useState, useTransition } from 'react';
import { clsx } from 'clsx';
import { IconCheck, IconChevronDown, IconEye } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { addRewatch } from '@/features/rewatch/actions/addRewatch';
import type { RewatchButtonProps } from '@/features/rewatch/types/rewatch';
import { toastError } from '@/shared/lib/toast';
import { Button } from '@/shared/ui/Button';

// Both dialogs only exist after a click, so they stay out of the page's first-load graph.
const RewatchHistoryModal = dynamic(
  () => import('@/features/rewatch/components/RewatchHistoryModal').then((m) => m.RewatchHistoryModal),
  { ssr: false },
);
const WatchActionModal = dynamic(
  () => import('@/features/rewatch/components/WatchActionModal').then((m) => m.WatchActionModal),
  { ssr: false },
);

/**
 * The movie's watch control: one button with two states.
 *
 * - Unwatched, it logs a watch in a single click. The title header does not mount it in
 *   that state: an untouched movie has only its tracking switch, and the control appears
 *   once the film has been watched (a logged watch, or a completed row).
 * - Watched, it reads as the state (`Watched · 2`) and opens Movie Options, where the
 *   three things left to do live: log another watch, open the watch history, remove the
 *   watch.
 *
 * It replaces a two-part pill — a `Watch (n)` half plus a bare history glyph — where the
 * history was also hidden behind a long-press and a right-click. Three routes to one
 * dialog, and only one of them labelled.
 */
export const RewatchButton = ({
  mediaType,
  mediaId,
  initialCount,
  watched = false,
  historyTitle,
  className,
}: RewatchButtonProps) => {
  const router = useRouter();
  // Keep the optimistic count tied to the server value it was derived from, so
  // a refreshed prop always wins without a setState-in-effect cascade.
  const [optimisticCount, setOptimisticCount] = useState<{
    base: number;
    value: number;
  } | null>(null);
  const count =
    optimisticCount?.base === initialCount ? optimisticCount.value : initialCount;
  // A completed movie has been watched even when no log exists yet.
  const watchedOnce = count >= 1 || watched;
  const displayCount = Math.max(count, watched ? 1 : 0);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleCountChange = useCallback(
    (nextCount: number) => {
      setOptimisticCount({ base: initialCount, value: nextCount });
    },
    [initialCount],
  );

  const handleAdd = () => {
    if (isPending) return;

    setOptimisticCount({ base: initialCount, value: count + 1 });

    startTransition(async () => {
      const result = await addRewatch(mediaType, mediaId);

      if (!result.success) {
        setOptimisticCount(null);
        toastError(result.error);
        return;
      }

      setOptimisticCount({ base: initialCount, value: result.rewatchCount });
      router.refresh();
    });
  };

  const handleClick = () => {
    // Anything already watched at least once asks first: another watch, the history,
    // or remove the watch instead of silently incrementing.
    if (watchedOnce) {
      setOptionsOpen(true);
      return;
    }

    handleAdd();
  };

  return (
    <>
      {optionsOpen && (
        <WatchActionModal
          mediaType={mediaType}
          mediaId={mediaId}
          title={historyTitle ?? 'This item'}
          watchCount={displayCount}
          onRewatch={handleCountChange}
          onUnwatch={handleCountChange}
          onOpenHistory={() => {
            setOptionsOpen(false);
            setHistoryOpen(true);
          }}
          onClose={() => setOptionsOpen(false)}
        />
      )}

      {historyOpen && (
        <RewatchHistoryModal
          mediaType={mediaType}
          mediaId={mediaId}
          title={historyTitle ?? 'This item'}
          initialCount={count}
          onCountChange={handleCountChange}
          onClose={() => setHistoryOpen(false)}
        />
      )}

      <Button
        type="button"
        onClick={handleClick}
        aria-haspopup={watchedOnce ? 'dialog' : undefined}
        disabled={isPending}
        loading={isPending}
        aria-label={
          watchedOnce
            ? `Watch options. ${displayCount} ${
                displayCount === 1 ? 'watch' : 'watches'
              } logged.`
            : 'Log a watch.'
        }
        title={
          watchedOnce
            ? 'Watch again, open the history, or remove the watch.'
            : 'Log a watch.'
        }
        variant="soft"
        tone="accent"
        size="sm"
        icon={
          watchedOnce ? (
            <IconCheck size={14} aria-hidden />
          ) : (
            <IconEye size={14} aria-hidden />
          )
        }
        className={clsx('h-control-sm px-2.5', className)}
      >
        <span>{watchedOnce ? `Watched · ${displayCount}` : 'Watch'}</span>
        {watchedOnce && <IconChevronDown size={13} className="opacity-70" aria-hidden />}
      </Button>
    </>
  );
};
