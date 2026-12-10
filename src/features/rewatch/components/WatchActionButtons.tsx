import { IconCircleX, IconHistory, IconLoader2, IconRotateClockwise } from '@tabler/icons-react';
import type { WatchActionButtonsProps } from '@/features/rewatch/types/watchActionButtons';
import { Button } from '@/shared/ui/Button';

/**
 * The choices a watched item offers: log another watch, review the history, or clear
 * them. The destructive row sits last; the history row only appears when the caller can
 * actually open it.
 */
export const WatchActionButtons = ({
  noun,
  pendingAction,
  busy,
  onRewatch,
  onUnwatch,
  onOpenHistory,
}: WatchActionButtonsProps) => (
  <div className="flex flex-col gap-2.5">
    <Button
      type="button"
      onClick={onRewatch}
      disabled={busy}
      variant="soft"
      tone="accent"
      className="group w-full items-center justify-start gap-3 rounded-card px-4 py-3 text-left disabled:cursor-wait"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-accent-bright/20 text-accent-ink">
        {pendingAction === 'rewatch' ? (
          <IconLoader2 size={16} className="animate-spin" />
        ) : (
          <IconRotateClockwise
            size={16}
            className="transition-transform duration-300 group-hover:-rotate-45"
          />
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-bold text-accent-tint">
          {pendingAction === 'rewatch' ? 'Logging rewatch…' : 'Rewatch'}
        </span>
        <span className="block text-micro text-ink-muted">
          Log another watch of this {noun} with the current timestamp.
        </span>
      </span>
    </Button>

    {onOpenHistory && (
      <Button
        type="button"
        onClick={onOpenHistory}
        disabled={busy}
        variant="soft"
        tone="neutral"
        className="group w-full items-center justify-start gap-3 rounded-card px-4 py-3 text-left disabled:cursor-wait"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-surface-soft-hover text-ink-secondary">
          <IconHistory size={16} />
        </span>
        <span className="min-w-0">
          <span className="block text-xs font-bold text-ink">Watch history</span>
          <span className="block text-micro text-ink-muted">
            Every logged watch of this {noun}, with dates.
          </span>
        </span>
      </Button>
    )}

    <Button
      type="button"
      onClick={onUnwatch}
      disabled={busy}
      variant="soft"
      tone="danger"
      className="group w-full items-center justify-start gap-3 rounded-card px-4 py-3 text-left disabled:cursor-wait"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-danger-soft text-danger">
        {pendingAction === 'unwatch' ? (
          <IconLoader2 size={16} className="animate-spin" />
        ) : (
          <IconCircleX size={16} />
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-bold text-danger">
          {pendingAction === 'unwatch' ? 'Clearing watches…' : 'Unwatch'}
        </span>
        <span className="block text-micro text-ink-muted">
          Clear the watched status and watch history of this {noun}. Ratings are kept.
        </span>
      </span>
    </Button>
  </div>
);
