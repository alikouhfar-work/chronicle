'use client';

import { useState } from 'react';
import { IconSend, IconX } from '@tabler/icons-react';
import { reportComment } from '@/features/comments/actions/reportComment';
import {
  COMMENT_REPORT_NOTE_MAX_LENGTH,
  COMMENT_REPORT_REASONS,
  COMMENT_REPORT_REASON_LABELS,
  type CommentReportReason,
} from '@/features/comments/constants';
import type { CommentReportFormProps } from '@/features/comments/types/commentReport';
import { toastError, toastSuccess } from '@/shared/lib/toast';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { Textarea } from '@/shared/ui/Textarea';

/**
 * Inline report form: one reason plus an optional note. Reporting is per reader
 * per review, so a repeat submission is a no-op upstream — the UI also drops the
 * flag once the report lands.
 */
export const CommentReportForm = ({ commentId, onClose, onReported }: CommentReportFormProps) => {
  const [reason, setReason] = useState<CommentReportReason>('spam');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (submitting) return;

    setSubmitting(true);
    setError(null);

    const result = await reportComment({ commentId, reason, note: note.trim() || undefined });
    setSubmitting(false);

    if (!result.success) {
      setError(result.error ?? 'Could not send the report. Please try again.');
      toastError(result.error);
      return;
    }

    toastSuccess(
      result.alreadyReported
        ? 'You already reported this review. Thanks again.'
        : 'Thanks — a moderator will look at this review.',
      'Report sent',
    );
    onReported();
    onClose();
  };

  return (
    <div className="mt-3 space-y-2 rounded-control border border-warning/30 bg-warning-soft p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-micro font-bold tracking-wider text-ink-secondary uppercase">
          Report this review
        </p>
        <IconButton
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Cancel report"
          variant="ghost"
          size="sm"
          icon={<IconX size={12} />}
        />
      </div>

      <fieldset className="flex flex-wrap gap-x-3 gap-y-1.5" disabled={submitting}>
        <legend className="sr-only">Reason</legend>
        {COMMENT_REPORT_REASONS.map((value) => (
          <label
            key={value}
            className="flex cursor-pointer items-center gap-1.5 text-micro text-ink-secondary"
          >
            <input
              type="radio"
              name={`report-reason-${commentId}`}
              value={value}
              checked={reason === value}
              onChange={() => setReason(value)}
              className="accent-rating"
            />
            {COMMENT_REPORT_REASON_LABELS[value]}
          </label>
        ))}
      </fieldset>

      <Textarea
        value={note}
        onChange={(event) => setNote(event.target.value.slice(0, COMMENT_REPORT_NOTE_MAX_LENGTH))}
        disabled={submitting}
        aria-label="Report note (optional)"
        placeholder="Anything a moderator should know (optional)"
        rows={2}
        size="sm"
        textareaClassName="text-ink-secondary"
      />

      {error && (
        <p role="alert" className="text-micro text-danger">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          onClick={onClose}
          disabled={submitting}
          variant="outline"
          tone="neutral"
          size="sm"
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={() => void submit()}
          disabled={submitting}
          loading={submitting}
          variant="solid"
          tone="accent"
          size="sm"
          icon={<IconSend size={12} />}
        >
          Send report
        </Button>
      </div>
    </div>
  );
};
