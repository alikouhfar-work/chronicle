import { IconCalendarPlus } from '@tabler/icons-react';
import { Input } from '@/shared/ui/Input';
import { Button } from '@/shared/ui/Button';
import type { RewatchHistoryFooterProps } from '@/features/rewatch/types/rewatchHistoryFooter';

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
      <Input
        id="watch-date"
        type="datetime-local"
        value={customDate}
        onChange={(event) => onCustomDateChange(event.target.value)}
        disabled={disabled}
        size="md"
        className="min-w-0 flex-1"
      />
      <Button
        type="button"
        onClick={onAdd}
        disabled={disabled || loading}
        variant="solid"
        tone="accent"
        className="font-bold"
      >
        {adding ? 'Adding…' : 'Add Watch'}
      </Button>
    </div>
    {error && (
      <p className="rounded-xs border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger">
        {error}
      </p>
    )}
  </div>
);
