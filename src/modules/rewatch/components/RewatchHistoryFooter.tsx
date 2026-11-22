import { IconCalendarPlus } from '@tabler/icons-react';
import type { RewatchHistoryFooterProps } from '@/modules/rewatch/types/rewatchHistoryFooter';

/** The "add a watch with a custom date" row plus its inline error. */
export const RewatchHistoryFooter = ({
  customDate,
  onCustomDateChange,
  onAdd,
  disabled,
  adding,
  loading,
  error,
}: RewatchHistoryFooterProps) => (
  <div className="space-y-2.5 border-t border-line pt-4">
    <label
      htmlFor="watch-date"
      className="flex items-center gap-1.5 text-xs font-semibold text-ink-secondary"
    >
      <IconCalendarPlus size={14} className="text-accent-ink" />
      <span>Add a watch with a custom date</span>
    </label>
    <div className="flex flex-col gap-2 sm:flex-row">
      <input
        id="watch-date"
        type="datetime-local"
        value={customDate}
        onChange={(event) => onCustomDateChange(event.target.value)}
        disabled={disabled}
        className="min-w-0 flex-1 rounded-control border border-line bg-surface-soft px-3 py-2 text-xs text-ink focus-visible:ring-2 focus:ring-accent/40 focus:outline-none"
      />
      <button
        type="button"
        onClick={onAdd}
        disabled={disabled || loading}
        className="apple-pill-btn cursor-pointer bg-accent px-4 py-2 text-xs font-bold text-ink shadow-card shadow-accent/25 hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {adding ? 'Adding…' : 'Add Watch'}
      </button>
    </div>
    {error && (
      <p className="rounded-xs border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger">
        {error}
      </p>
    )}
  </div>
);
