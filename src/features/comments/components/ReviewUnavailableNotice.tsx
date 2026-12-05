import { IconAlertCircle, IconX } from '@tabler/icons-react';
import type { ReviewUnavailableNoticeProps } from '@/features/comments/types/reviewUnavailableNotice';

/** Shown when a notification deep link points at a comment that is gone. */
export const ReviewUnavailableNotice = ({ onDismiss }: ReviewUnavailableNoticeProps) => (
  <div
    role="status"
    className="glass-card flex items-start gap-3 rounded-card border border-accent-ink bg-accent-bright/8 p-4"
  >
    <IconAlertCircle size={16} className="mt-px shrink-0 text-accent-ink" />
    <p className="flex-1 text-xs leading-relaxed text-ink-secondary">
      That comment is unavailable — it may have been deleted. Showing the latest reviews instead.
    </p>
    <button
      type="button"
      onClick={onDismiss}
      aria-label="Dismiss notice"
      className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-pill text-ink-subtle transition-colors hover:bg-surface-soft hover:text-ink"
    >
      <IconX size={13} />
    </button>
  </div>
);
