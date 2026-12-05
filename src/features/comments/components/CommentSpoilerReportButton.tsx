'use client';

import { useState } from 'react';
import { IconAlertTriangle, IconEyeOff, IconLoader2 } from '@tabler/icons-react';
import { reportComment } from '@/features/comments/actions/reportComment';
import { COMMENT_SPOILER_REPORT_REASON } from '@/features/comments/constants';
import type { CommentSpoilerReportButtonProps } from '@/features/comments/types/commentReport';
import { toastError, toastSuccess } from '@/shared/lib/toast';

/**
 * One-tap spoiler flag. It writes the same `CommentReport` row the reason form
 * does, with the `spoiler` reason, and retires itself optimistically: the
 * reader gets instant confirmation while the server catches up, and a failure
 * puts the button back rather than pretending it landed.
 */
export const CommentSpoilerReportButton = ({
  commentId,
  onReported,
  reported = false,
}: CommentSpoilerReportButtonProps) => {
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(reported);

  const flag = async () => {
    if (sending || done) return;

    setSending(true);
    setDone(true);

    const result = await reportComment({
      commentId,
      reason: COMMENT_SPOILER_REPORT_REASON,
    });

    setSending(false);

    if (!result.success) {
      setDone(false);
      toastError(result.error, 'Couldn’t report the spoiler.');
      return;
    }

    onReported();
    toastSuccess(
      result.alreadyReported
        ? 'You already flagged this review.'
        : 'A moderator will check this review for spoilers.',
      'Spoiler reported',
    );
  };

  if (done) {
    return (
      <span
        role="status"
        className="flex items-center gap-1 rounded-xs bg-warning-soft px-2 py-1 text-micro font-semibold text-rating"
      >
        {sending ? (
          <IconLoader2 size={11} className="animate-spin motion-reduce:animate-none" />
        ) : (
          <IconAlertTriangle size={11} />
        )}
        {sending ? 'Reporting spoiler…' : 'Spoiler reported'}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void flag()}
      disabled={sending}
      aria-busy={sending}
      aria-label="Report this review as an unmarked spoiler"
      title="Report spoiler"
      className="flex cursor-pointer items-center gap-1 rounded-xs bg-surface-soft px-2 py-1 text-micro font-medium text-ink-muted transition-colors hover:bg-warning-soft hover:text-rating disabled:cursor-wait disabled:opacity-60"
    >
      {sending ? (
        <IconLoader2 size={11} className="animate-spin motion-reduce:animate-none" />
      ) : (
        <IconEyeOff size={11} />
      )}
      Report spoiler
    </button>
  );
};
