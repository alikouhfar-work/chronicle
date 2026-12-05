import { IconCircleX, IconLoader2, IconRotateClockwise } from '@tabler/icons-react';
import type { WatchActionButtonsProps } from '@/features/rewatch/types/watchActionButtons';

/** The two choices a watched item offers: log another watch, or clear them. */
export const WatchActionButtons = ({
  noun,
  pendingAction,
  busy,
  onRewatch,
  onUnwatch,
}: WatchActionButtonsProps) => (
  <div className="flex flex-col gap-2.5">
    <button
      type="button"
      onClick={onRewatch}
      disabled={busy}
      aria-busy={pendingAction === 'rewatch'}
      className="group flex w-full cursor-pointer items-center gap-3 rounded-card border border-accent-line bg-accent-bright/15 px-4 py-3 text-left transition-colors hover:bg-accent-bright/25 disabled:cursor-wait disabled:opacity-60"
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
    </button>

    <button
      type="button"
      onClick={onUnwatch}
      disabled={busy}
      aria-busy={pendingAction === 'unwatch'}
      className="group flex w-full cursor-pointer items-center gap-3 rounded-card border border-danger/30 bg-danger-soft px-4 py-3 text-left transition-colors hover:bg-danger-soft disabled:cursor-wait disabled:opacity-60"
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
    </button>
  </div>
);
